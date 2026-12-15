"use client";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check, CircleAlert, CircleCheck, Moon, Plus, Search, Sun, X } from "lucide-react";
import { useStore, type Health, type Stats } from "@/lib/store";
import { UNIVERSITIES } from "@/lib/universities";
import { DEPARTMENTS } from "@/lib/departments";
import type { Workspace } from "@/lib/types";

/** Native dialog: focus stays inside, Escape closes it, and focus returns afterwards. */
export function Modal({ title, onClose, children, side = false, wide = false }: { title: string; onClose: () => void; children: ReactNode; side?: boolean; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null), id = useId();
  useEffect(() => { const d = ref.current; if (d && !d.open) { d.showModal(); d.querySelector<HTMLElement>("[data-autofocus]")?.focus(); } }, []);
  return (
    <dialog ref={ref} className={`modal ${side ? "modal-side" : ""} ${wide ? "modal-wide" : ""}`} aria-labelledby={id}
      onClose={onClose} onKeyDown={(e) => e.stopPropagation()} onMouseDown={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
      <div className="modal-box">
        <header className="modal-head"><h2 id={id}>{title}</h2><button type="button" className="icon-btn" aria-label="Close" onClick={() => ref.current?.close()}><X size={18} /></button></header>
        {children}
      </div>
    </dialog>
  );
}

/** Switches between light and dark mode and remembers the choice on this device. */
export function ThemeButton({ className = "", label = false, size = 17 }: { className?: string; label?: boolean; size?: number }) {
  const flip = () => {
    const root = document.documentElement, next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("unilab:theme", next); } catch { /* Private mode: the choice lasts until the page closes. */ }
  };
  return (
    <button type="button" className={`theme-btn ${className}`} onClick={flip} title="Switch light or dark mode">
      <span className="on-light"><Moon size={size} aria-hidden /><span className={label ? "" : "sr-only"}>Dark mode</span></span>
      <span className="on-dark"><Sun size={size} aria-hidden /><span className={label ? "" : "sr-only"}>Light mode</span></span>
    </button>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return <div className="toasts" role="status" aria-live="polite" popover="manual" ref={(el) => {
    // Re-opened on every toast so it sits above any open dialog.
    if (!el) return; if (el.matches(":popover-open")) el.hidePopover(); if (toasts.length) el.showPopover();
  }}>{toasts.map((t) => <div key={t.id} className={`toast ${t.bad ? "bad" : ""}`}>{t.bad ? <CircleAlert size={17} /> : <CircleCheck size={17} />}{t.text}</div>)}</div>;
}

interface Option { id: string; name: string; note?: string; group: string }
const TYPE = { public: "Public universities", private: "Private universities", international: "International universities" };
const UNI_OPTIONS: Option[] = UNIVERSITIES.map((u) => ({ id: u.id, name: u.name, note: u.short, group: TYPE[u.type] })).sort((a, b) => (a.group === b.group ? a.name.localeCompare(b.name) : 0));
const DEPT_OPTIONS: Option[] = DEPARTMENTS.map((d) => ({ id: d.id, name: d.name, group: d.group }));
const plain = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9 ]/g, "");

export function Picker({ kind, value, onPick, onClose }: { kind: "university" | "department"; value: string; onPick: (id: string, name: string) => void; onClose: () => void }) {
  const [q, setQ] = useState(""), [group, setGroup] = useState("");
  const options = kind === "university" ? UNI_OPTIONS : DEPT_OPTIONS;
  const groups = useMemo(() => [...new Set(options.map((o) => o.group))], [options]);
  const words = plain(q).split(" ").filter(Boolean);
  const found = options.filter((o) => (!group || o.group === group) && words.every((w) => plain(`${o.name} ${o.note ?? ""}`).includes(w)));
  const rank = (o: Option) => { const n = plain(o.note ?? ""), k = plain(q).trim(); return n === k ? 0 : n.startsWith(k) ? 1 : plain(o.name).startsWith(k) ? 2 : 3; };
  const sections: [string, Option[]][] = words.length ? [["Matches", [...found].sort((a, b) => rank(a) - rank(b))]] : groups.map((g) => [g, found.filter((o) => o.group === g)]);
  const first = sections.find(([, l]) => l.length)?.[1][0];
  const custom = q.trim();
  const pick = (id: string, name: string) => { onPick(id, name); onClose(); };
  return (
    <Modal title={kind === "university" ? "Choose your university" : "Choose your department"} onClose={onClose}>
      <div className="picker-search"><Search size={17} aria-hidden />
        <input data-autofocus value={q} onChange={(e) => setQ(e.target.value)} aria-label={`Search ${kind}`} placeholder={kind === "university" ? "Search by name or short form, e.g. BUET" : "Search departments"}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (first && q) pick(first.id, first.name); } }} />
      </div>
      <div className="chips">
        <button type="button" className="chip" aria-pressed={!group} onClick={() => setGroup("")}>All</button>
        {groups.map((g) => <button type="button" key={g} className="chip" aria-pressed={group === g} onClick={() => setGroup(g)}>{g.replace(" universities", "")}</button>)}
      </div>
      <div className="picker-list">
        {sections.map(([g, list]) => list.length > 0 && (
          <section key={g} aria-label={g}><h3>{g} <span>{list.length}</span></h3>
            {list.map((o) => <button type="button" key={o.id} className="picker-row" aria-current={o.id === value || undefined} onClick={() => pick(o.id, o.name)}>
              {o.note && <span className="uni-badge">{o.note}</span>}<span>{o.name}</span>{o.id === value && <Check size={16} />}
            </button>)}
          </section>))}
        {!found.length && <p className="empty">Nothing matches “{q}”.</p>}
        {custom.length > 2 && <button type="button" className="picker-row add" onClick={() => pick("own-" + plain(custom).trim().replace(/ +/g, "-"), custom)}><Plus size={16} /><span>Use “{custom}” as my {kind}</span></button>}
      </div>
      {!custom && <p className="picker-foot">Not listed? Type its full name to add it.</p>}
    </Modal>
  );
}

/** Change university and department from anywhere in the app. */
export function WorkspaceDialog({ onClose }: { onClose: () => void }) {
  const { user, setWorkspace, toast } = useStore();
  const [ws, setWs] = useState<Workspace>(() => ({ universityId: user!.universityId, universityName: user!.universityName, departmentId: user!.departmentId, departmentName: user!.departmentName }));
  const [pick, setPick] = useState<"university" | "department" | null>(null);
  return (
    <Modal title="Your university and department" onClose={onClose}>
      <p className="muted">Each university keeps its own equipment, loans and reports. Your department decides which lab opens first.</p>
      <div className="stack">
        <PickField label="University" value={ws.universityName} onClick={() => setPick("university")} />
        <PickField label="Department" value={ws.departmentName} onClick={() => setPick("department")} />
      </div>
      <button type="button" className="btn primary" onClick={() => { setWorkspace(ws); toast(`Now viewing ${ws.universityName}.`); onClose(); }}>Save changes</button>
      {pick && <Picker kind={pick} value={pick === "university" ? ws.universityId : ws.departmentId} onClose={() => setPick(null)}
        onPick={(id, name) => setWs((w) => (pick === "university" ? { ...w, universityId: id, universityName: name } : { ...w, departmentId: id, departmentName: name }))} />}
    </Modal>
  );
}
export function PickField({ label, value, placeholder, onClick, error }: { label: string; value: string; placeholder?: string; onClick: () => void; error?: string }) {
  const id = useId();
  return <div className="field"><span id={id} className="label">{label}</span>
    <button type="button" className={`input pick ${value ? "" : "is-empty"}`} aria-labelledby={`${id} ${id}v`} aria-invalid={!!error} title={value || undefined} onClick={onClick}><span id={`${id}v`}>{value || placeholder}</span></button>
    {error && <span className="error">{error}</span>}</div>;
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return <label className="field"><span className="label">{label}</span>{children}{error ? <span className="error">{error}</span> : hint ? <span className="hint">{hint}</span> : null}</label>;
}

const HEALTH: Record<Health, string> = { available: "Available", in_use: "All in use", maintenance: "In maintenance", retired: "Retired" };
export function HealthBadge({ s, count = false }: { s: Stats; count?: boolean }) {
  return <span className={`badge ${s.status}`}><i />{count && s.status === "available" ? `Available: ${s.available}/${s.total}` : HEALTH[s.status]}</span>;
}
const TONE: Record<string, [string, string]> = {
  requested: ["wait", "Requested"], issued: ["in_use", "On loan"], overdue: ["maintenance", "Overdue"], returned: ["available", "Returned"], rejected: ["retired", "Declined"],
  open: ["maintenance", "Needs review"], in_maintenance: ["in_use", "In maintenance"], repaired: ["available", "Repaired"], dismissed: ["retired", "Dismissed"],
  in_progress: ["in_use", "In progress"], completed: ["available", "Completed"], Low: ["retired", "Low"], Medium: ["in_use", "Medium"], High: ["maintenance", "High"],
  active: ["available", "Active"], suspended: ["maintenance", "Suspended"],
};
export function Tag({ k }: { k: string }) { const [tone, text] = TONE[k] ?? ["retired", k]; return <span className={`badge ${tone}`}><i />{text}</span>; }

/** Sends signed-out visitors to the sign-in page and brings them back afterwards. */
export function RequireUser({ children }: { children: ReactNode }) {
  const { ready, user, data } = useStore(), router = useRouter(), wasIn = useRef(false);
  useEffect(() => {
    if (user) wasIn.current = true;
    if (!ready || user) return;
    // Only remember the page for someone arriving signed out, not for someone who just signed out.
    if (!wasIn.current) sessionStorage.setItem("unilab:next", location.pathname + location.search);
    router.replace("/");
  }, [ready, user, router]);
  if (!user || !data) return <div className="loading" role="status">Opening your labs…</div>;
  return <>{children}</>;
}
