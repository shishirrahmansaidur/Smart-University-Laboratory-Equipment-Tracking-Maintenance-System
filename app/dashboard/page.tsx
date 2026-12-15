"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { isOverdue, labTotals, useStore } from "@/lib/store";
import { LABS, labOf } from "@/lib/labs";
import { homeLab } from "@/lib/departments";
import { canManage, canRepair } from "@/lib/roles";
import { fmtDate } from "@/lib/seed";
import { EquipmentDrawer } from "@/components/EquipmentDrawer";
import { Station } from "@/components/Station";
import { Tag } from "@/components/ui";
import { EqCell, PageHead } from "@/components/parts";

const ago = (at: number) => { const m = Math.max(1, Math.round((Date.now() - at) / 60000)); return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };

export default function Overview() {
  const { user, data, decideLoan, triageDamage, startJob } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const d = data!, me = user!, manage = canManage(me.role), repair = canRepair(me.role), all = labTotals(d), lab = labOf(homeLab(me.departmentId));
  const eq = (id: string) => d.equipment.find((e) => e.id === id)!;
  const mine = d.loans.filter((l) => l.borrowerId === me.idNo), onLoan = mine.filter((l) => l.status === "issued"), late = (manage ? d.loans : mine).filter(isOverdue);
  const requests = d.loans.filter((l) => l.status === "requested"), reports = d.damage.filter((r) => r.status === "open"), jobs = d.jobs.filter((j) => j.status !== "completed");
  const home = labTotals(d, lab.id);

  const stats: [string, string | number, string, string][] = repair
    ? [["Available now", all.available, `of ${all.total} units`, "/dashboard/availability"],
      ...(manage ? [["On loan", all.issued, `${late.length} overdue`, "/dashboard/issues"] as [string, number, string, string]] : [["Damage to review", reports.length, "new reports", "/dashboard/damage"] as [string, number, string, string]]),
      ["Out of service", all.out, `${reports.length} need review`, "/dashboard/damage"], ["Open jobs", jobs.length, `${jobs.filter((j) => j.status === "in_progress").length} in progress`, "/dashboard/maintenance"]]
    : [["On loan to you", onLoan.length, late.length ? `${late.length} overdue` : "none overdue", "/dashboard/issues"], ["Waiting for approval", mine.filter((l) => l.status === "requested").length, "requests", "/dashboard/issues"],
      [`Available in ${lab.tab}`, home.available, `of ${home.total} units`, "/dashboard/availability"], ["Available in all labs", all.available, `of ${all.total} units`, "/dashboard/availability"]];

  return (
    <>
      <PageHead title={`Hello, ${me.name.replace(/^Dr\. /, "").split(" ")[0]}`} text={repair ? "Here's what needs you today, across every lab." : "Your equipment, requests and nearest lab."}><Link href="/labs" className="btn primary">Explore labs <ArrowRight size={16} /></Link></PageHead>
      <div className="stats">{stats.map(([label, n, sub, href]) => <Link key={label} href={href}><span>{label}</span><strong>{n}</strong><em className={/^[1-9]\d* overdue/.test(sub) ? "late" : ""}>{sub}</em></Link>)}</div>

      <div className="split">
        {repair ? (
          <section className="panel"><h2>Needs attention</h2>
            <ul className="todo">
              {manage && requests.slice(0, 3).map((l) => <li key={l.id}><EqCell eq={eq(l.equipmentId)} sub={`${l.borrower} requested ${l.qty}, due back ${fmtDate(l.dueOn)}`} onOpen={() => setOpen(l.equipmentId)} /><div className="actions"><button type="button" className="btn small primary" onClick={() => decideLoan(l.id, true)}>Issue</button><button type="button" className="btn small" onClick={() => decideLoan(l.id, false)}>Decline</button></div></li>)}
              {reports.slice(0, 3).map((r) => <li key={r.id}><EqCell eq={eq(r.equipmentId)} sub={r.description} onOpen={() => setOpen(r.equipmentId)} /><div className="actions"><Tag k={r.severity} /><button type="button" className="btn small" onClick={() => triageDamage(r.id, true)}>Send to repair</button></div></li>)}
              {!manage && d.jobs.filter((j) => j.status === "requested").slice(0, 4).map((j) => <li key={j.id}><EqCell eq={eq(j.equipmentId)} sub={j.description} onOpen={() => setOpen(j.equipmentId)} /><div className="actions"><Tag k={j.priority} /><button type="button" className="btn small primary" onClick={() => startJob(j.id)}>Start</button></div></li>)}
              {!requests.length && !reports.length && !d.jobs.some((j) => j.status === "requested") && <li className="muted">Nothing is waiting. New requests and reports will appear here.</li>}
            </ul></section>
        ) : (
          <section className="panel"><h2>Your equipment</h2>
            <ul className="todo">{mine.filter((l) => l.status === "issued" || l.status === "requested").map((l) => <li key={l.id}><EqCell eq={eq(l.equipmentId)} sub={l.status === "issued" ? `Return by ${fmtDate(l.dueOn)}` : `Requested ${fmtDate(l.requestedOn)}`} onOpen={() => setOpen(l.equipmentId)} /><Tag k={isOverdue(l) ? "overdue" : l.status} /></li>)}
              {!mine.some((l) => l.status === "issued" || l.status === "requested") && <li className="muted">You have nothing on loan. Explore a lab to request equipment.</li>}</ul></section>
        )}
        {repair ? (
          <section className="panel"><h2>Recent activity</h2><ol className="feed">{d.activity.slice(0, 7).map((a) => <li key={a.id}><p><strong>{a.who}</strong> {a.text}</p><time>{ago(a.at)}</time></li>)}</ol></section>
        ) : (
          <Link href="/labs" className="panel lab-card"><Station lab={lab} equipment={d.equipment} /><h2>{lab.name}</h2><p className="muted">{lab.focus}. {home.available} of {home.total} units available.</p></Link>
        )}
      </div>

      <section className="panel"><div className="panel-head"><h2>Units by lab</h2><ul className="legend"><li><i className="s-ok" />Available</li><li><i className="s-use" />On loan</li><li><i className="s-out" />Out of service</li></ul></div>
        <div className="bars" role="table" aria-label="Units by lab">
          <div role="row" className="bar-row bar-head"><span role="columnheader">Lab</span><span role="columnheader" aria-label="Share" /><span role="columnheader">Available</span><span role="columnheader">On loan</span><span role="columnheader">Out</span></div>
          {LABS.map((l) => { const t = labTotals(d, l.id); return (
            <div role="row" className="bar-row" key={l.id}><Link role="rowheader" href={`/dashboard/availability?lab=${l.id}`}>{l.tab}</Link>
              <span role="cell" className="bar">{([["s-ok", t.available, "available"], ["s-use", t.issued, "on loan"], ["s-out", t.out, "out of service"]] as const).map(([c, n, text]) => n > 0 && <i key={c} className={c} style={{ flexGrow: n }} data-tip={`${n} of ${t.total} ${text}`} />)}</span>
              <span role="cell">{t.available}</span><span role="cell">{t.issued}</span><span role="cell">{t.out}</span></div>); })}
        </div></section>
      {open && <EquipmentDrawer id={open} onClose={() => setOpen(null)} />}
    </>
  );
}
