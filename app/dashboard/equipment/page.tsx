"use client";
import { useEffect, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { statsFor, useStore } from "@/lib/store";
import { LABS, labOf } from "@/lib/labs";
import { homeLab } from "@/lib/departments";
import { fmtDate, iso, KINDS } from "@/lib/seed";
import type { Condition, Equipment, LabId } from "@/lib/types";
import { EquipmentDrawer } from "@/components/EquipmentDrawer";
import { Thumb } from "@/components/Station";
import { Field, HealthBadge, Modal } from "@/components/ui";
import { Empty, EqCell, Filter, LabSelect, matches, PageHead, SearchBox } from "@/components/parts";

export default function EquipmentPage() {
  const { data, user, setRetired, deleteEquipment } = useStore(), owner = user!.role === "super";
  const [gone, setGone] = useState<Equipment | null>(null);
  const [lab, setLab] = useState(""), [q, setQ] = useState(""), [show, setShow] = useState<"active" | "retired">("active"), [edit, setEdit] = useState<Equipment | "new" | null>(null), [open, setOpen] = useState<string | null>(null);
  useEffect(() => { if (new URLSearchParams(location.search).has("new")) { setEdit("new"); history.replaceState(null, "", location.pathname); } }, []);
  const base = data!.equipment.filter((e) => (!lab || e.labId === lab) && matches(q, e.name, e.id, e.room)), list = base.filter((e) => !!e.retired === (show === "retired"));
  return (
    <>
      <PageHead title="Equipment register" text="Every item your labs own, with its room, condition and calibration."><button type="button" className="btn primary" onClick={() => setEdit("new")}><Plus size={17} />Register equipment</button></PageHead>
      <div className="toolbar"><SearchBox value={q} onChange={setQ} label="Search name, asset ID or room" /><LabSelect value={lab} onChange={setLab} /><Filter value={show} onChange={setShow} options={[["active", "In use", base.filter((e) => !e.retired).length], ["retired", "Retired", base.filter((e) => e.retired).length]]} /></div>
      {list.length ? <div className="panel table-wrap"><table><thead><tr><th>Equipment</th><th>Lab</th><th>Units</th><th>Condition</th><th>Calibrated</th><th>Status</th><th><span className="sr">Actions</span></th></tr></thead>
        <tbody>{list.map((e) => { const s = statsFor(data!, e); return <tr key={e.id}><td><EqCell eq={e} onOpen={() => setOpen(e.id)} /></td><td data-label="Lab">{labOf(e.labId).tab}</td><td data-label="Units" className="num">{s.available} / {s.total}</td><td data-label="Condition">{e.condition}</td><td data-label="Calibrated" className="num">{fmtDate(e.calibratedOn)}</td><td data-label="Status"><HealthBadge s={s} /></td>
          <td><div className="actions"><button type="button" className="btn small" onClick={() => setEdit(e)}>Edit</button><button type="button" className="btn small" onClick={() => setRetired(e.id, !e.retired)}>{e.retired ? "Restore" : "Retire"}</button>{owner && <button type="button" className="btn small danger" onClick={() => setGone(e)}>Delete</button>}</div></td></tr>; })}</tbody></table></div>
        : <Empty title={show === "retired" ? "Nothing is retired" : "No equipment found"} text={show === "retired" ? "Items you retire are kept here with their history." : "Try another word or lab, or register a new item."} />}
      {edit && <EquipmentForm eq={edit === "new" ? null : edit} lab={(lab as LabId) || null} onClose={() => setEdit(null)} />}
      {gone && <Modal title={`Delete ${gone.short}?`} onClose={() => setGone(null)}><p className="muted">This removes {gone.name} ({gone.id}) with its loans, damage reports and repair jobs. It can&apos;t be undone. To keep the history, retire it instead.</p><div className="actions"><button type="button" className="btn danger" onClick={() => { deleteEquipment(gone.id); setGone(null); }}>Delete equipment</button><button type="button" className="btn" onClick={() => setGone(null)}>Keep it</button></div></Modal>}
      {open && <EquipmentDrawer id={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function EquipmentForm({ eq, lab, onClose }: { eq: Equipment | null; lab: LabId | null; onClose: () => void }) {
  const { user, saveEquipment } = useStore();
  const [labId, setLabId] = useState<LabId>(eq?.labId ?? lab ?? homeLab(user!.departmentId)), [kind, setKind] = useState(eq?.kind ?? "meter"), [room, setRoom] = useState(eq?.room ?? labOf(labId).room), [err, setErr] = useState<Record<string, string>>({});
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), name = String(f.get("name")).trim(), total = Number(f.get("total")), calibratedOn = String(f.get("calibratedOn")), bad: Record<string, string> = {};
    if (name.length < 3) bad.name = "Enter the equipment name.";
    if (!Number.isInteger(total) || total < 1 || total > 999) bad.total = "Enter a whole number from 1 to 999.";
    if (!room.trim()) bad.room = "Enter the room.";
    if (calibratedOn > iso(0)) bad.cal = "This date can't be in the future.";
    setErr(bad); if (Object.keys(bad).length) return;
    const short = eq && eq.name === name ? eq.short : name.length > 26 ? name.slice(0, 25).trimEnd() + "…" : name;
    if (saveEquipment({ id: eq?.id, name, short, kind, labId, room: room.trim(), total, condition: f.get("condition") as Condition, calibratedOn, specs: String(f.get("specs")).trim() })) onClose();
  };
  return (
    <Modal wide title={eq ? `Edit #${eq.id}` : "Register equipment"} onClose={onClose}>
      <form className="stack" onSubmit={submit} noValidate>
        <div className="form-top"><div className="drawer-art"><Thumb kind={kind} /></div><div className="stack"><Field label="Equipment name" error={err.name}><input className="input" name="name" defaultValue={eq?.name} placeholder="Make, model and type" aria-invalid={!!err.name} /></Field><Field label="Closest picture"><select className="input" value={kind} onChange={(e) => setKind(e.target.value)}>{KINDS.map(([k, text]) => <option key={k} value={k}>{text}</option>)}</select></Field></div></div>
        <div className="two"><Field label="Lab" hint={eq ? "The asset ID keeps its original prefix." : undefined}><select className="input" value={labId} disabled={!!eq} onChange={(e) => { const v = e.target.value as LabId; setLabId(v); setRoom(labOf(v).room); }}>{LABS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field><Field label="Room" error={err.room}><input className="input" value={room} onChange={(e) => setRoom(e.target.value)} aria-invalid={!!err.room} /></Field></div>
        <div className="two"><Field label="Number of units" error={err.total}><input className="input" name="total" type="number" min={1} max={999} defaultValue={eq?.total ?? 1} aria-invalid={!!err.total} /></Field><Field label="Condition"><select className="input" name="condition" defaultValue={eq?.condition ?? "Good"}><option>Excellent</option><option>Good</option><option>Fair</option></select></Field></div>
        <Field label="Last calibrated" error={err.cal} hint="Leave empty if it doesn't need calibration."><input className="input" name="calibratedOn" type="date" max={iso(0)} defaultValue={eq?.calibratedOn} /></Field>
        <Field label="Specifications"><textarea className="input" name="specs" rows={2} defaultValue={eq?.specs} placeholder="Range, accuracy or included parts" /></Field>
        <div className="actions"><button className="btn primary">{eq ? "Save changes" : "Register equipment"}</button><button type="button" className="btn" onClick={onClose}>Cancel</button></div>
      </form>
    </Modal>
  );
}
