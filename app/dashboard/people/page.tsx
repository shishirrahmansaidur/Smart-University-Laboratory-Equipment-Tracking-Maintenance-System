"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { ROLE_ORDER, ROLES } from "@/lib/roles";
import type { Role } from "@/lib/types";
import { Tag } from "@/components/ui";
import { Empty, Filter, matches, PageHead, SearchBox } from "@/components/parts";

export default function People() {
  const { data, user, setActive } = useStore();
  const [q, setQ] = useState(""), [role, setRole] = useState<Role | "all">("all");
  const base = data!.people.filter((p) => matches(q, p.name, p.email, p.idNo, p.departmentName)), list = base.filter((p) => role === "all" || p.role === role);
  return (
    <>
      <PageHead title="People" text="Accounts at your university, their roles and what they currently hold." />
      <div className="toolbar"><SearchBox value={q} onChange={setQ} label="Search name, email or ID" /><Filter<Role | "all"> value={role} onChange={setRole} options={[["all", "Everyone", base.length], ...ROLE_ORDER.map((r) => [r, ROLES[r].label, base.filter((p) => p.role === r).length] as [Role, string, number])]} /></div>
      {list.length ? <div className="panel table-wrap"><table><thead><tr><th>Name</th><th>Role</th><th>Department</th><th>On loan</th><th>Account</th><th><span className="sr">Actions</span></th></tr></thead><tbody>{list.map((p) => <tr key={p.idNo}><td><span className="two-line"><strong>{p.name}</strong><span>{p.idNo}, {p.email}</span></span></td><td data-label="Role">{ROLES[p.role].label}</td><td data-label="Department">{p.departmentName}</td><td data-label="On loan" className="num">{data!.loans.filter((l) => l.borrowerId === p.idNo && l.status === "issued").reduce((a, l) => a + l.qty, 0)}</td><td data-label="Account"><Tag k={p.active ? "active" : "suspended"} /></td><td>{p.idNo !== user!.idNo && <div className="actions"><button type="button" className="btn small" onClick={() => setActive(p.idNo, !p.active)}>{p.active ? "Suspend" : "Restore"}</button></div>}</td></tr>)}</tbody></table></div>
        : <Empty title="No one found" text="Try another name, ID or role." />}
    </>
  );
}
