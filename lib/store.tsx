"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Condition, Data, Equipment, Job, LabId, Role, Severity, User, Workspace } from "./types";
import { createSeed, DEMO_PEOPLE, iso } from "./seed";
import { DEFAULT_DEPARTMENT } from "./departments";
import { DEFAULT_UNIVERSITY, UNIVERSITIES } from "./universities";
import { canBorrow, canManage, canRepair, canRequestJob } from "./roles";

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
      const labs = new Set(d.equipment.map((e) => e.labId));
      d.equipment.push(...createSeed(u).equipment.filter((e) => !labs.has(e.labId)));
    }
    if (!d.people.some((p) => p.idNo === u.idNo)) d.people.push({ ...u, passHash: undefined });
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
      async signUp(f: { name: string; email: string; role: Role; password: string } & Workspace): Promise<Refusal> {
        const accounts = read<User[]>(localStorage, K.accounts) ?? [], email = f.email.trim().toLowerCase();
        if (accounts.some((a) => a.email === email)) return "An account with this email already exists. Sign in instead.";
        const prefix = { student: "STU", faculty: "FAC", staff: "LAB", technician: "TEC", admin: "ADM" }[f.role];
        const { password, ...rest } = f;
        const u: User = { ...rest, name: f.name.trim(), email, id: email, idNo: `${prefix}-${2001 + accounts.length}`, active: true, passHash: await hash(email, password) };
        write(localStorage, K.accounts, [...accounts, u]);
        startSession(u, true); toast(`Account created. Your ID is ${u.idNo}.`);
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
      demo(role: Role) {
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
        const me = userRef.current; if (!me || me.role !== "admin") return;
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
          if (me.role !== "admin") return NO;
          if (idNo === me.idNo) return "You can't suspend your own account.";
          const p = d.people.find((x) => x.idNo === idNo)!; p.active = active;
          log(d, me, `${active ? "restored" : "suspended"} ${p.name}`); return null;
        }, active ? "Account restored." : "Account suspended.");
      },
    };
  }, [openWorkspace, startSession, toast]);

  return { ready, user, data, toasts, toast, ...actions };
}

type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) { return <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>; }
export function useStore() { const s = useContext(Ctx); if (!s) throw new Error("useStore needs StoreProvider"); return s; }
