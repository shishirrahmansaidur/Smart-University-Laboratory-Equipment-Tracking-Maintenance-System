"use client";
import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { homeLab } from "@/lib/departments";
import { fmtDate } from "@/lib/seed";
import { canRepair } from "@/lib/roles";
import type { Job, JobStatus } from "@/lib/types";
import { EquipmentDrawer, type DrawerTab } from "@/components/EquipmentDrawer";
import { Field, Modal, Tag } from "@/components/ui";
import { EqCell, LabSelect, matches, PageHead, SearchBox } from "@/components/parts";

const COLUMNS: [JobStatus, string, string][] = [["requested", "Requested", "No jobs waiting."], ["in_progress", "In progress", "Nobody is working on a job."], ["completed", "Completed", "Finished jobs are kept here."]];
export default function Maintenance() {
  const { data, user, startJob } = useStore(), repair = canRepair(user!.role);
  const [lab, setLab] = useState(""), [q, setQ] = useState(""), [open, setOpen] = useState<{ id: string; tab: DrawerTab } | null>(null), [finish, setFinish] = useState<Job | null>(null);
  const eq = (id: string) => data!.equipment.find((e) => e.id === id)!;
  const base = data!.jobs.filter((j) => (!lab || eq(j.equipmentId).labId === lab) && matches(q, j.description, j.id, j.equipmentId, j.type, j.assignee ?? "", eq(j.equipmentId).name));
  const start = () => { const pick = data!.equipment.find((e) => e.labId === (lab || homeLab(user!.departmentId)) && !e.retired); if (pick) setOpen({ id: pick.id, tab: "report" }); };
  return (
    <>
      <PageHead title="Maintenance" text="Repairs, calibration and servicing. Completing a job puts the unit back in service."><button type="button" className="btn primary" onClick={start}><Plus size={17} />Request maintenance</button></PageHead>
      <div className="toolbar"><SearchBox value={q} onChange={setQ} label="Search jobs or equipment" /><LabSelect value={lab} onChange={setLab} /></div>
      <div className="board">{COLUMNS.map(([s, title, none]) => { const list = base.filter((j) => j.status === s); return <section key={s} aria-label={title}><h2>{title} <span>{list.length}</span></h2>
        {list.map((j) => <article key={j.id} className="panel job"><EqCell eq={eq(j.equipmentId)} sub={`${j.id}, ${j.type}`} onOpen={() => setOpen({ id: j.equipmentId, tab: "details" })} /><p>{j.completedOn ? j.resolution : j.description}</p>
          <p className="muted">{j.completedOn ? `Done by ${j.assignee} on ${fmtDate(j.completedOn)}` : j.assignee ? `Assigned to ${j.assignee}` : `Requested by ${j.requestedBy}, ${fmtDate(j.requestedOn)}`}</p>
          {s !== "completed" && <div className="report-foot"><Tag k={j.priority} />{repair && (s === "requested" ? <button type="button" className="btn small primary" onClick={() => startJob(j.id)}>Start job</button> : <button type="button" className="btn small primary" onClick={() => setFinish(j)}>Complete</button>)}</div>}</article>)}
        {!list.length && <p className="board-empty">{none}</p>}</section>; })}</div>
      {open && <EquipmentDrawer key={open.id + open.tab} id={open.id} tab={open.tab} onClose={() => setOpen(null)} />}
      {finish && <CompleteForm job={finish} name={eq(finish.equipmentId).name} onClose={() => setFinish(null)} />}
    </>
  );
}

function CompleteForm({ job, name, onClose }: { job: Job; name: string; onClose: () => void }) {
  const { completeJob } = useStore(), [err, setErr] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const note = String(new FormData(e.currentTarget).get("note")).trim();
    if (note.length < 5) return setErr("Say briefly what was done.");
    if (completeJob(job.id, note)) onClose();
  };
  return <Modal title={`Complete ${job.type.toLowerCase()}`} onClose={onClose}><p className="muted">{name}: {job.description}</p><form className="stack" onSubmit={submit} noValidate><Field label="What was done?" error={err}><textarea className="input" name="note" rows={3} placeholder="Parts replaced, settings changed or test results" aria-invalid={!!err} /></Field><button className="btn primary">Complete job</button></form></Modal>;
}
