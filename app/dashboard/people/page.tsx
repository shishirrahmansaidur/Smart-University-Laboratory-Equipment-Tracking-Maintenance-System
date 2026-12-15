"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { ROLE_ORDER, ROLES, type OpenRole } from "@/lib/roles";
import type { Role, User } from "@/lib/types";
import { Modal, Tag } from "@/components/ui";
import { Empty, Filter, matches, PageHead, SearchBox } from "@/components/parts";

export default function People() {
  const { data, user, setActive, deleteAccount, setRole: assign } = useStore(), owner = user!.role === "super";
  const [gone, setGone] = useState<User | null>(null);
  const [q, setQ] = useState(""), [role, setRole] = useState<Role | "all">("all");
  const base = data!.people.filter((p) => matches(q, p.name, p.email, p.idNo, p.departmentName)), list = base.filter((p) => role === "all" || p.role === role);
  return (
    <>
      <PageHead title="People" text={owner ? "Accounts at this university. Choose a role to change what someone can do." : "Accounts at your university, their roles and what they currently hold."} />
      <div className="toolbar"><SearchBox value={q} onChange={setQ} label="Search name, email or ID" /><Filter<Role | "all"> value={role} onChange={setRole} options={[["all", "Everyone", base.length], ...ROLE_ORDER.map((r) => [r, ROLES[r].label, base.filter((p) => p.role === r).length] as [Role, string, number])]} /></div>
      {list.length ? <div className="panel table-wrap"><table><thead><tr><th>Name</th><th>Role</th><th>Department</th><th>On loan</th><th>Account</th><th><span className="sr">Actions</span></th></tr></thead><tbody>{list.map((p) => <tr key={p.idNo}><td><span className="two-line"><strong>{p.name}</strong><span>{p.idNo}, {p.email}</span></span></td><td data-label="Role">{owner && p.role !== "super" ? <select className="input role-pick" aria-label={`Role for ${p.name}`} value={p.role} onChange={(e) => assign(p.idNo, e.target.value as OpenRole)}>{ROLE_ORDER.map((r) => <option key={r} value={r}>{ROLES[r].label}</option>)}</select> : ROLES[p.role].label}</td><td data-label="Department">{p.departmentName}</td><td data-label="On loan" className="num">{data!.loans.filter((l) => l.borrowerId === p.idNo && l.status === "issued").reduce((a, l) => a + l.qty, 0)}</td><td data-label="Account"><Tag k={p.active ? "active" : "suspended"} /></td><td>{p.idNo !== user!.idNo && p.role !== "super" && <div className="actions"><button type="button" className="btn small" onClick={() => setActive(p.idNo, !p.active)}>{p.active ? "Suspend" : "Restore"}</button>{owner && <button type="button" className="btn small danger" onClick={() => setGone(p)}>Delete</button>}</div>}</td></tr>)}</tbody></table></div>
        : <Empty title="No one found" text="Try another name, ID or role." />}
      {gone && <Modal title={`Delete ${gone.name}'s account?`} onClose={() => setGone(null)}><p className="muted">{gone.name} won&apos;t be able to sign in again, and any waiting requests are removed. It can&apos;t be undone. To block the account for now, suspend it instead.</p><div className="actions"><button type="button" className="btn danger" onClick={() => { deleteAccount(gone.idNo); setGone(null); }}>Delete account</button><button type="button" className="btn" onClick={() => setGone(null)}>Keep it</button></div></Modal>}
    </>
  );
}
