"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { homeLab } from "@/lib/departments";
import { fmtDate } from "@/lib/seed";
import { canRepair } from "@/lib/roles";
import type { Damage } from "@/lib/types";
import { EquipmentDrawer, type DrawerTab } from "@/components/EquipmentDrawer";
import { Tag } from "@/components/ui";
import { Empty, EqCell, Filter, LabSelect, matches, PageHead, SearchBox } from "@/components/parts";

type Show = "open" | "in_maintenance" | "closed";
export default function DamagePage() {
  const { data, user, triageDamage } = useStore(), repair = canRepair(user!.role);
  const [lab, setLab] = useState(""), [q, setQ] = useState(""), [show, setShow] = useState<Show>("open"), [open, setOpen] = useState<{ id: string; tab: DrawerTab } | null>(null);
  const eq = (id: string) => data!.equipment.find((e) => e.id === id)!;
  const base = data!.damage.filter((r) => (repair || r.reporterId === user!.idNo) && (!lab || eq(r.equipmentId).labId === lab) && matches(q, r.description, r.reporter, r.id, r.equipmentId, eq(r.equipmentId).name));
  const is = (r: Damage, s: Show) => (s === "closed" ? r.status === "repaired" || r.status === "dismissed" : r.status === s), n = (s: Show) => base.filter((r) => is(r, s)).length;
  const list = base.filter((r) => is(r, show)).sort((a, b) => b.reportedOn.localeCompare(a.reportedOn));
  const start = () => { const pick = data!.equipment.find((e) => e.labId === (lab || homeLab(user!.departmentId)) && !e.retired); if (pick) setOpen({ id: pick.id, tab: "report" }); };
  return (
    <>
      <PageHead title="Damage reports" text={repair ? "Check each report, then send it for repair or put the unit back in service." : "Problems you've reported, and what happened next."}><button type="button" className="btn primary" onClick={start}><Plus size={17} />Report damage</button></PageHead>
      <div className="toolbar"><SearchBox value={q} onChange={setQ} label="Search reports" /><LabSelect value={lab} onChange={setLab} /><Filter value={show} onChange={setShow} options={[["open", "Needs review", n("open")], ["in_maintenance", "In maintenance", n("in_maintenance")], ["closed", "Closed", n("closed")]]} /></div>
      {list.length ? <ul className="reports">{list.map((r) => <li key={r.id} className="panel report"><EqCell eq={eq(r.equipmentId)} onOpen={() => setOpen({ id: r.equipmentId, tab: "details" })} /><p>{r.description}</p><p className="muted">{r.id}, reported by {r.reporter} on {fmtDate(r.reportedOn)}</p><div className="report-foot"><span className="actions"><Tag k={r.severity} />{r.status !== "open" && <Tag k={r.status} />}</span>
        {repair && r.status === "open" && <span className="actions"><button type="button" className="btn small primary" onClick={() => triageDamage(r.id, true)}>Send to repair</button><button type="button" className="btn small" onClick={() => triageDamage(r.id, false)}>Dismiss</button></span>}</div></li>)}</ul>
        : <Empty title="No reports here" text={show === "open" ? "Every reported problem has been looked at." : "Reports move here as they're handled."} />}
      {open && <EquipmentDrawer key={open.id + open.tab} id={open.id} tab={open.tab} onClose={() => setOpen(null)} />}
    </>
  );
}
