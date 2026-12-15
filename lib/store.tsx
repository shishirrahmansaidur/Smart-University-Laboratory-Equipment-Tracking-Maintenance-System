"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Condition, Data, Equipment, Job, LabId, Role, Severity, User, Workspace } from "./types";
import { ADDED_IDS, byLab, createSeed, DEMO_PEOPLE, iso } from "./seed";
import { LABS } from "./labs";
import { DEFAULT_DEPARTMENT } from "./departments";
import { DEFAULT_UNIVERSITY, UNIVERSITIES } from "./universities";
import { canBorrow, canManage, canRepair, canRequestJob, isAdmin, ROLES, type OpenRole } from "./roles";

/*
 * Phase 1 keeps everything in the browser. Pages only talk to the functions returned by useStore(),
 * so Phase 2 can swap the bodies for API calls without touching the interface.
 */
const K = { session: "unilab:session", accounts: "unilab:accounts", workspace: "unilab:workspace", data: "unilab:data:v1:" };
const uni = UNIVERSITIES.find((u) => u.id === DEFAULT_UNIVERSITY)!;
export const DEFAULT_WORKSPACE: Workspace = {
  universityId: uni.id, universityName: uni.name, departmentId: DEFAULT_DEPARTMENT.id, departmentName: DEFAULT_DEPARTMENT.name,
};

function read<T>(s: Storage, key: string): T | null { try { return JSON.parse(s.getItem(key) ?? "null"); } catch { return null; } }
function write(s: Storage, key: string, v: unknown) { try { s.setItem(key, JSON.stringify(v)); } catch { /* storage full or blocked */ } }
async function hash(email: string, password: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`unilab|${email.toLowerCase()}|${password}`));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
/** SHA-256 of the creator's setup code. The code has 24 random characters, so the hash can be public. */
const CREATOR_CODE = "cd29045bdbe34a3c3afb481fe93ac9304d1c3572542a25f5d13c989c7c913316", CREATOR_ID = "SUP-001";
async function isCreatorCode(code: string) {
  const raw = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`unilab-creator|${raw}`));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("") === CREATOR_CODE;
}
export const savedWorkspace = () => read<Workspace>(localStorage, K.workspace) ?? DEFAULT_WORKSPACE;

export type Health = "available" | "in_use" | "maintenance" | "retired";
export interface Stats { total: number; issued: number; out: number; available: number; status: Health }
export function statsFor(data: Data, eq: Equipment): Stats {
  const issued = data.loans.filter((l) => l.equipmentId === eq.id && l.status === "issued").reduce((a, l) => a + l.qty, 0);
  const faults = data.damage.filter((d) => d.equipmentId === eq.id && d.status === "open").length
    + data.jobs.filter((j) => j.equipmentId === eq.id && j.status !== "completed").length;
  // A fault on a unit that is still on loan is already counted as issued.
  const out = Math.min(faults, eq.total - issued), available = eq.total - issued - out;
  return { total: eq.total, issued, out, available, status: eq.retired ? "retired" : available > 0 ? "available" : out > 0 ? "maintenance" : "in_use" };
}
export const isOverdue = (l: { status: string; dueOn: string }) => l.status === "issued" && l.dueOn < iso(0);
export function labTotals(data: Data, labId?: LabId) {
  return data.equipment.filter((e) => !e.retired && (!labId || e.labId === labId)).reduce((a, e) => {
    const s = statsFor(data, e);
    return { total: a.total + s.total, issued: a.issued + s.issued, out: a.out + s.out, available: a.available + s.available };
  }, { total: 0, issued: 0, out: 0, available: 0 });
}

export interface PlatformRow extends Workspace { units: number; available: number; issued: number; damage: number; jobs: number; people: number }
/** Every university that has been opened in this browser. */
export function platformRows(): PlatformRow[] {
  return Object.keys(localStorage).filter((k) => k.startsWith(K.data)).flatMap((k) => {
    const d = read<Data>(localStorage, k), universityId = k.slice(K.data.length);
    if (!d?.equipment) return [];
    const home = d.people.find((p) => p.role !== "super") ?? d.people[0], t = labTotals(d);
    return [{ universityId, universityName: UNIVERSITIES.find((u) => u.id === universityId)?.name ?? home?.universityName ?? universityId, departmentId: home?.departmentId ?? DEFAULT_DEPARTMENT.id, departmentName: home?.departmentName ?? DEFAULT_DEPARTMENT.name,
      units: t.total, available: t.available, issued: t.issued, damage: d.damage.filter((x) => x.status === "open").length, jobs: d.jobs.filter((j) => j.status !== "completed").length, people: d.people.filter((p) => p.role !== "super").length }];
  }).sort((a, b) => a.universityName.localeCompare(b.universityName));
}

export interface Toast { id: number; text: string; bad?: boolean }
type Refusal = string | null;

function useStoreValue() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<Data | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dataRef = useRef<Data | null>(null);
  const userRef = useRef<User | null>(null);
  const toastId = useRef(0);

  const toast = useCallback((text: string, bad = false) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, text, bad }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const openWorkspace = useCallback((u: User | null) => {
    userRef.current = u; setUser(u);
    if (!u) { dataRef.current = null; setData(null); return; }
    const key = K.data + u.universityId;
    let d = read<Data>(localStorage, key);
    if (!d?.equipment) d = createSeed(u);
    else {
      // A lab added after these records were saved still gets its starting equipment.
      // Labs already set up are remembered, so deleted equipment doesn't come back.
      const labs = new Set(d.labs ?? d.equipment.map((e) => e.labId));
      const have = new Set(d.equipment.map((e) => e.id)), old = (d.kit ?? 1) < 2;
      const fresh = createSeed(u).equipment.filter((e) => !have.has(e.id) && (!labs.has(e.labId) || (old && ADDED_IDS.has(e.id))));
      if (fresh.length) d.equipment = [...d.equipment, ...fresh].sort(byLab);
    }
    d.labs = LABS.map((l) => l.id); d.kit = 2;
    const mine = d.people.find((p) => p.idNo === u.idNo);
    if (!mine) d.people.push({ ...u, passHash: undefined });
    else Object.assign(mine, { name: u.name, email: u.email });
    write(localStorage, key, d); dataRef.current = d; setData(d);
  }, []);

  useEffect(() => {
    openWorkspace(read<User>(localStorage, K.session) ?? read<User>(sessionStorage, K.session));
    setReady(true);
  }, [openWorkspace]);

  const startSession = useCallback((u: User, keep: boolean) => {
    const safe = { ...u, passHash: undefined };
    localStorage.removeItem(K.session); sessionStorage.removeItem(K.session);
    write(keep ? localStorage : sessionStorage, K.session, safe);
    write(localStorage, K.workspace, { universityId: u.universityId, universityName: u.universityName, departmentId: u.departmentId, departmentName: u.departmentName });
    openWorkspace(safe);
  }, [openWorkspace]);

  const actions = useMemo(() => {
    const NO = "Your role can't do that.";
    /** Runs one change on a copy of the data. A returned string is the reason it was refused. */
    const change = (fn: (d: Data, me: User, id: (prefix: string) => string) => Refusal, done: string): boolean => {
      const me = userRef.current, cur = dataRef.current;
      if (!me || !cur) return false;
      const d = structuredClone(cur);
      const err = fn(d, me, (p) => `${p}-${++d.seq}`);
      if (err) { toast(err, true); return false; }
      dataRef.current = d; setData(d); write(localStorage, K.data + me.universityId, d); toast(done);
      return true;
    };
    const log = (d: Data, me: User, text: string, equipmentId?: string) => {
      d.activity = [{ id: `A${++d.seq}`, at: Date.now(), who: me.name, text, equipmentId }, ...d.activity].slice(0, 60);
    };
    const eqOf = (d: Data, id: string) => d.equipment.find((e) => e.id === id)!;

    return {
      async signUp(f: { name: string; email: string; role: OpenRole; password: string } & Workspace): Promise<Refusal> {
        const accounts = read<User[]>(localStorage, K.accounts) ?? [], email = f.email.trim().toLowerCase();
        if (accounts.some((a) => a.email === email)) return "An account with this email already exists. Sign in instead.";
        const prefix = { student: "STU", faculty: "FAC", staff: "LAB", technician: "TEC", admin: "ADM" }[f.role];
        const { password, ...rest } = f;
        const u: User = { ...rest, name: f.name.trim(), email, id: email, idNo: `${prefix}-${2001 + accounts.length}`, active: true, passHash: await hash(email, password) };
        write(localStorage, K.accounts, [...accounts, u]);
        startSession(u, true); toast(`Account created. Your ID is ${u.idNo}.`);
        return null;
      },
      /** Sets up the one Super Admin, or gives that account a new password. Both need the creator's code. */
      async setUpCreator(f: { name: string; email: string; password: string; code: string }): Promise<{ field: "code" | "email"; text: string } | null> {
        if (!(await isCreatorCode(f.code))) return { field: "code", text: "That setup code isn't right. Check it and try again." };
        const accounts = read<User[]>(localStorage, K.accounts) ?? [], email = f.email.trim().toLowerCase();
        if (accounts.some((a) => a.email === email && a.role !== "super")) return { field: "email", text: "Another account already uses this email. Enter a different one." };
        const u: User = { ...savedWorkspace(), id: CREATOR_ID, idNo: CREATOR_ID, name: f.name.trim(), email, role: "super", active: true, passHash: await hash(email, f.password) };
        write(localStorage, K.accounts, [...accounts.filter((a) => a.role !== "super"), u]);
        startSession(u, true); toast("You're signed in as Super Admin.");
        return null;
      },
      async signIn(login: string, password: string, keep: boolean): Promise<Refusal> {
        const accounts = read<User[]>(localStorage, K.accounts) ?? [], key = login.trim().toLowerCase();
        const u = accounts.find((a) => a.email === key || a.idNo.toLowerCase() === key);
        if (!u || u.passHash !== (await hash(u.email, password))) return "That ID or password doesn't match an account.";
        const person = read<Data>(localStorage, K.data + u.universityId)?.people.find((p) => p.idNo === u.idNo);
        if (person && !person.active) return "This account is suspended. Ask your lab admin to restore it.";
        startSession(u, keep); toast(`Welcome back, ${u.name}.`);
        return null;
      },
      demo(role: OpenRole) {
        const p = DEMO_PEOPLE[role];
        startSession({ ...savedWorkspace(), ...p, id: p.idNo, role, active: true }, true);
        toast(`You're exploring as ${p.name}.`);
      },
      signOut() { localStorage.removeItem(K.session); sessionStorage.removeItem(K.session); openWorkspace(null); },
      setWorkspace(ws: Workspace) {
        const me = userRef.current; if (!me) return;
        const accounts = read<User[]>(localStorage, K.accounts) ?? [];
        write(localStorage, K.accounts, accounts.map((a) => (a.email === me.email ? { ...a, ...ws } : a)));
        startSession({ ...me, ...ws }, !!localStorage.getItem(K.session));
      },
      resetData() {
        const me = userRef.current; if (!me || !isAdmin(me.role)) return;
        localStorage.removeItem(K.data + me.universityId); openWorkspace(me); toast("Sample data restored.");
      },

      saveEquipment(f: Omit<Equipment, "addedOn" | "id"> & { id?: string }) {
        return change((d, me) => {
          if (!canManage(me.role)) return NO;
          if (f.id) {
            const e = eqOf(d, f.id), s = statsFor(d, e);
            if (f.total < s.issued + s.out) return `${s.issued + s.out} units are on loan or out of service, so the total can't be lower.`;
            Object.assign(e, f); log(d, me, `updated ${e.short}`, e.id); return null;
          }
          const used = new Set(d.equipment.map((e) => e.id)); let n = 501; while (used.has(`${f.labId}-${n}`)) n++;
          const e: Equipment = { ...f, id: `${f.labId}-${n}`, addedOn: iso(0) };
          d.equipment.unshift(e); log(d, me, `registered ${e.short}`, e.id); return null;
        }, f.id ? "Equipment updated." : "Equipment registered.");
      },
      setRetired(equipmentId: string, retired: boolean) {
        return change((d, me) => {
          if (!canManage(me.role)) return NO;
          const e = eqOf(d, equipmentId);
          if (retired && statsFor(d, e).issued) return "Units are still on loan. Receive them before retiring this item.";
          e.retired = retired; log(d, me, `${retired ? "retired" : "restored"} ${e.short}`, e.id); return null;
        }, retired ? "Equipment retired." : "Equipment restored.");
      },

      /** Staff and admins issue on the spot; everyone else sends a request. */
      borrow(f: { equipmentId: string; qty: number; borrower: string; borrowerId: string; purpose: string; dueOn: string }) {
        const now = canManage(userRef.current?.role ?? "student");
        return change((d, me, id) => {
          if (!canBorrow(me.role)) return NO;
          const e = eqOf(d, f.equipmentId), s = statsFor(d, e);
          if (e.retired) return "This item is retired.";
          if (f.qty < 1 || f.qty > s.available) return s.available ? `Only ${s.available} available right now.` : "None are available right now.";
          d.loans.unshift({ ...f, id: id("LN"), requestedOn: iso(0), status: now ? "issued" : "requested", issuedOn: now ? iso(0) : undefined });
          log(d, me, `${now ? "issued" : "requested"} ${f.qty} × ${e.short}${now ? ` to ${f.borrower}` : ""}`, e.id); return null;
        }, now ? "Equipment issued." : "Request sent to lab staff.");
      },
      decideLoan(loanId: string, approve: boolean) {
        return change((d, me) => {
          if (!canManage(me.role)) return NO;
          const l = d.loans.find((x) => x.id === loanId)!, e = eqOf(d, l.equipmentId);
          if (l.status !== "requested") return "This request was already handled.";
          if (approve && (e.retired || statsFor(d, e).available < l.qty)) return "Not enough units available to issue this.";
          l.status = approve ? "issued" : "rejected"; if (approve) l.issuedOn = iso(0);
          log(d, me, `${approve ? "issued" : "declined"} ${e.short} for ${l.borrower}`, e.id); return null;
        }, approve ? "Equipment issued." : "Request declined.");
      },
      returnLoan(loanId: string, condition: Condition, note: string) {
        return change((d, me, id) => {
          if (!canManage(me.role)) return NO;
          const l = d.loans.find((x) => x.id === loanId)!, e = eqOf(d, l.equipmentId);
          if (l.status !== "issued") return "This loan is already closed.";
          Object.assign(l, { status: "returned", returnedOn: iso(0), returnCondition: condition });
          if (condition === "Damaged") d.damage.unshift({ id: id("DR"), equipmentId: e.id, severity: "Medium", description: note || "Returned damaged", reporter: me.name, reporterId: me.idNo, reportedOn: iso(0), status: "open" });
          log(d, me, `received ${e.short} from ${l.borrower}`, e.id); return null;
        }, condition === "Damaged" ? "Returned. A damage report was opened." : "Equipment returned.");
      },

      reportDamage(f: { equipmentId: string; severity: Severity; description: string }) {
        return change((d, me, id) => {
          d.damage.unshift({ ...f, id: id("DR"), reporter: me.name, reporterId: me.idNo, reportedOn: iso(0), status: "open" });
          log(d, me, `reported damage on ${eqOf(d, f.equipmentId).short}`, f.equipmentId); return null;
        }, "Damage reported. Lab staff can see it now.");
      },
      triageDamage(damageId: string, repair: boolean) {
        return change((d, me, id) => {
          if (!canRepair(me.role)) return NO;
          const r = d.damage.find((x) => x.id === damageId)!, e = eqOf(d, r.equipmentId);
          if (r.status !== "open") return "This report was already handled.";
          r.status = repair ? "in_maintenance" : "dismissed";
          if (repair) d.jobs.unshift({ id: id("MT"), equipmentId: e.id, type: "Repair", priority: r.severity, description: r.description, requestedBy: me.name, requestedOn: iso(0), status: "requested", damageId });
          log(d, me, repair ? `sent ${e.short} for repair` : `cleared ${e.short} after a check`, e.id); return null;
        }, repair ? "Sent to maintenance." : "Report dismissed. The unit is back in service.");
      },
      requestJob(f: Pick<Job, "equipmentId" | "type" | "priority" | "description">) {
        return change((d, me, id) => {
          if (!canRequestJob(me.role)) return NO;
          d.jobs.unshift({ ...f, id: id("MT"), requestedBy: me.name, requestedOn: iso(0), status: "requested" });
          log(d, me, `requested ${f.type.toLowerCase()} for ${eqOf(d, f.equipmentId).short}`, f.equipmentId); return null;
        }, "Maintenance requested.");
      },
      startJob(jobId: string) {
        return change((d, me) => {
          if (!canRepair(me.role)) return NO;
          const j = d.jobs.find((x) => x.id === jobId)!;
          if (j.status !== "requested") return "Work on this job has already started.";
          j.status = "in_progress"; j.assignee = me.name; log(d, me, `started work on ${eqOf(d, j.equipmentId).short}`, j.equipmentId); return null;
        }, "Job started and assigned to you.");
      },
      completeJob(jobId: string, resolution: string) {
        return change((d, me) => {
          if (!canRepair(me.role)) return NO;
          const j = d.jobs.find((x) => x.id === jobId)!, e = eqOf(d, j.equipmentId);
          if (j.status !== "in_progress") return "Start this job before completing it.";
          Object.assign(j, { status: "completed", completedOn: iso(0), resolution });
          if (j.type === "Calibration") e.calibratedOn = iso(0);
          const r = d.damage.find((x) => x.id === j.damageId); if (r) r.status = "repaired";
          log(d, me, `finished ${j.type.toLowerCase()} on ${e.short}`, e.id); return null;
        }, "Job completed. The unit is back in service.");
      },
      setActive(idNo: string, active: boolean) {
        return change((d, me) => {
          if (!isAdmin(me.role)) return NO;
          if (idNo === me.idNo) return "You can't suspend your own account.";
          const p = d.people.find((x) => x.idNo === idNo)!;
          if (p.role === "super") return "The Super Admin account can't be suspended.";
          p.active = active;
          log(d, me, `${active ? "restored" : "suspended"} ${p.name}`); return null;
        }, active ? "Account restored." : "Account suspended.");
      },
      /** Deleting is for the Super Admin only. Everyone else retires equipment or suspends accounts. */
      deleteEquipment(equipmentId: string) {
        return change((d, me) => {
          if (me.role !== "super") return NO;
          const e = eqOf(d, equipmentId);
          if (statsFor(d, e).issued) return "Units are still on loan. Receive them before deleting this item.";
          const keep = (x: { equipmentId: string }) => x.equipmentId !== equipmentId;
          d.equipment = d.equipment.filter((x) => x.id !== equipmentId);
          d.loans = d.loans.filter(keep); d.damage = d.damage.filter(keep); d.jobs = d.jobs.filter(keep);
          d.activity = d.activity.map((a) => (a.equipmentId === equipmentId ? { ...a, equipmentId: undefined } : a));
          log(d, me, `deleted ${e.short}`); return null;
        }, "Equipment deleted.");
      },
      deleteAccount(idNo: string) {
        return change((d, me) => {
          if (me.role !== "super") return NO;
          const p = d.people.find((x) => x.idNo === idNo)!;
          if (p.role === "super") return "The Super Admin account can't be deleted.";
          if (d.loans.some((l) => l.borrowerId === idNo && l.status === "issued")) return `${p.name} still has equipment on loan. Receive it first.`;
          d.people = d.people.filter((x) => x.idNo !== idNo);
          d.loans = d.loans.filter((l) => l.borrowerId !== idNo || l.status !== "requested");
          const accounts = read<User[]>(localStorage, K.accounts) ?? [];
          write(localStorage, K.accounts, accounts.filter((a) => a.idNo !== idNo));
          log(d, me, `deleted the account of ${p.name}`); return null;
        }, "Account deleted.");
      },
      setRole(idNo: string, role: OpenRole) {
        return change((d, me) => {
          if (me.role !== "super") return NO;
          const p = d.people.find((x) => x.idNo === idNo)!;
          if (p.role === "super") return "The Super Admin role can't be changed.";
          p.role = role;
          // The sign-in account keeps its own copy of the role.
          const accounts = read<User[]>(localStorage, K.accounts) ?? [];
          write(localStorage, K.accounts, accounts.map((a) => (a.idNo === idNo ? { ...a, role } : a)));
          log(d, me, `made ${p.name} ${ROLES[role].label}`); return null;
        }, "Role updated.");
      },
    };
  }, [openWorkspace, startSession, toast]);

  return { ready, user, data, toasts, toast, ...actions };
}

type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) { return <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>; }
export function useStore() { const s = useContext(Ctx); if (!s) throw new Error("useStore needs StoreProvider"); return s; }
