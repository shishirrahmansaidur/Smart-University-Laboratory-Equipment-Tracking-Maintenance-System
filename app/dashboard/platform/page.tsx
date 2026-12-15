"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { platformRows, useStore } from "@/lib/store";
import { UNIVERSITIES } from "@/lib/universities";
import { WorkspaceDialog } from "@/components/ui";
import { Empty, matches, PageHead, SearchBox } from "@/components/parts";

export default function Platform() {
  const { data, user, setWorkspace, toast } = useStore(), router = useRouter();
  const [q, setQ] = useState(""), [add, setAdd] = useState(false);
  // Reading again whenever the open records change keeps the totals current.
  const rows = useMemo(() => platformRows(), [data]); // eslint-disable-line react-hooks/exhaustive-deps
  const sum = (k: "units" | "issued" | "damage" | "jobs" | "people") => rows.reduce((a, r) => a + r[k], 0), list = rows.filter((r) => matches(q, r.universityName));
  const stats: [string, number, string][] = [["Universities in use", rows.length, `of ${UNIVERSITIES.length} listed`], ["Equipment units", sum("units"), `${sum("issued")} on loan`], ["Accounts", sum("people"), "all universities"], ["Open problems", sum("damage") + sum("jobs"), `${sum("damage")} reports, ${sum("jobs")} jobs`]];
  const open = (r: (typeof rows)[number]) => { setWorkspace({ universityId: r.universityId, universityName: r.universityName, departmentId: r.departmentId, departmentName: r.departmentName }); toast(`Now managing ${r.universityName}.`); router.push("/dashboard/people"); };
  return (
    <>
      <PageHead title="Platform" text="Every university opened on this device. In this version, records stay on the device where they were made."><button type="button" className="btn primary" onClick={() => setAdd(true)}>Open a university</button></PageHead>
      <div className="stats plain">{stats.map(([label, n, sub]) => <div key={label}><span>{label}</span><strong>{n}</strong><em>{sub}</em></div>)}</div>
      <div className="toolbar"><SearchBox value={q} onChange={setQ} label="Search universities" /></div>
      {list.length ? <div className="panel table-wrap"><table><thead><tr><th>University</th><th>Units</th><th>Available</th><th>On loan</th><th>Problems</th><th>Accounts</th><th><span className="sr">Actions</span></th></tr></thead><tbody>{list.map((r) => <tr key={r.universityId}><td><strong>{r.universityName}</strong></td><td data-label="Units" className="num">{r.units}</td><td data-label="Available" className="num">{r.available}</td><td data-label="On loan" className="num">{r.issued}</td><td data-label="Problems" className="num">{r.damage + r.jobs}</td><td data-label="Accounts" className="num">{r.people}</td><td>{r.universityId === user!.universityId ? <span className="muted">Open now</span> : <div className="actions"><button type="button" className="btn small" onClick={() => open(r)}>Manage</button></div>}</td></tr>)}</tbody></table></div>
        : <Empty title="No university found" text="Try another name, or open a new university." />}
      {add && <WorkspaceDialog onClose={() => setAdd(false)} />}
    </>
  );
}
