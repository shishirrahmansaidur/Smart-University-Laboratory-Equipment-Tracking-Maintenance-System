"use client";
import { useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { isOverdue, statsFor, useStore } from "@/lib/store";
import { fmtDate, iso } from "@/lib/seed";
import { labOf } from "@/lib/labs";
import { canBorrow, canManage, canRequestJob } from "@/lib/roles";
import type { JobType, Severity } from "@/lib/types";
import { Field, HealthBadge, Modal } from "./ui";
import { Thumb } from "./Station";

export type DrawerTab = "details" | "borrow" | "report";

export function EquipmentDrawer({ id: startId, tab: startTab = "details", onClose }: { id: string; tab?: DrawerTab; onClose: () => void }) {
  const { data, user } = useStore();
  const [id, setId] = useState(startId), [tab, setTab] = useState<DrawerTab>(startTab);
  const eq = data?.equipment.find((e) => e.id === id);
  if (!data || !user || !eq) return null;
  const s = statsFor(data, eq), manage = canManage(user.role);
  const siblings = data.equipment.filter((e) => e.labId === eq.labId && (!e.retired || e.id === id));
  const tabs: [DrawerTab, string][] = [["details", "Details"], ...(canBorrow(user.role) ? [["borrow", manage ? "Issue" : "Request"] as [DrawerTab, string]] : []), ["report", "Report a problem"]];
  return (
    <Modal side title={eq.name} onClose={onClose}>
      <div className="drawer-hero"><div className="drawer-art"><Thumb kind={eq.kind} /></div>
        <div><p className="mono">#{eq.id}</p><p className="drawer-count"><strong>{s.available}</strong> of {s.total} available</p><HealthBadge s={s} /></div></div>
      <Field label={`Item in ${labOf(eq.labId).name}`}>
        <select className="input" value={id} onChange={(e) => setId(e.target.value)}>{siblings.map((e) => <option key={e.id} value={e.id}>{e.name} (#{e.id})</option>)}</select>
      </Field>
      <div className="tabs" role="tablist">{tabs.map(([k, label]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{label}</button>)}</div>
      {tab === "details" && <Details id={id} />}
      {tab === "borrow" && <BorrowForm key={id} id={id} onDone={onClose} />}
      {tab === "report" && <ReportForm key={id} id={id} onDone={onClose} />}
    </Modal>
  );
}

function Details({ id }: { id: string }) {
  const { data, user } = useStore();
  const eq = data!.equipment.find((e) => e.id === id)!, s = statsFor(data!, eq), seesAll = canRequestJob(user!.role);
  const history = [
    ...data!.loans.filter((l) => l.equipmentId === id && l.issuedOn && (seesAll || l.borrowerId === user!.idNo)).map((l) => ({ on: l.returnedOn ?? l.issuedOn!, key: l.id, text: l.returnedOn ? `Returned by ${l.borrower}` : `On loan to ${l.borrower}, due ${fmtDate(l.dueOn)}`, bad: isOverdue(l) })),
    ...data!.damage.filter((d) => d.equipmentId === id).map((d) => ({ on: d.reportedOn, key: d.id, text: `Damage reported: ${d.description}`, bad: true })),
    ...data!.jobs.filter((j) => j.equipmentId === id).map((j) => ({ on: j.completedOn ?? j.requestedOn, key: j.id, text: j.completedOn ? `${j.type} completed: ${j.resolution}` : `${j.type} ${j.status === "in_progress" ? "in progress" : "requested"}`, bad: false })),
  ].sort((a, b) => b.on.localeCompare(a.on)).slice(0, 8);
  return (
    <div className="stack">
      <dl className="specs">
        <div><dt>Lab room</dt><dd>{eq.room}</dd></div><div><dt>Condition</dt><dd>{eq.condition}</dd></div>
        <div><dt>Last calibrated</dt><dd>{fmtDate(eq.calibratedOn)}</dd></div><div><dt>On loan</dt><dd>{s.issued}</dd></div>
        <div><dt>Out of service</dt><dd>{s.out}</dd></div><div className="full"><dt>Specifications</dt><dd>{eq.specs || "None added"}</dd></div>
      </dl>
      <section><h3 className="sub">History</h3>
        {history.length ? <ol className="timeline">{history.map((h) => <li key={h.key} className={h.bad ? "bad" : ""}><span>{h.text}</span><time>{fmtDate(h.on)}</time></li>)}</ol> : <p className="muted">No loans, damage or servicing recorded yet.</p>}
      </section>
      <section className="qr"><QRCodeSVG value={`${location.origin}/dashboard/availability?item=${eq.id}`} size={92} fgColor="#112a20" title={`QR label for ${eq.id}`} />
        <div><h3 className="sub">QR label</h3><p className="muted">Print this and stick it on the equipment. Scanning it opens this record.</p></div></section>
    </div>
  );
}

function BorrowForm({ id, onDone }: { id: string; onDone: () => void }) {
  const { data, user, borrow } = useStore();
  const s = statsFor(data!, data!.equipment.find((e) => e.id === id)!), manage = canManage(user!.role);
  const people = data!.people.filter((p) => p.active && canBorrow(p.role));
  const [who, setWho] = useState(manage ? "" : user!.idNo), [err, setErr] = useState<Record<string, string>>({});
  if (!s.available) return <p className="notice">No units are available right now. Check back once a loan is returned or a repair is finished.</p>;
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), qty = Number(f.get("qty")), purpose = String(f.get("purpose")).trim(), p = people.find((x) => x.idNo === who);
    const bad: Record<string, string> = {};
    if (!p) bad.who = "Choose who is borrowing this.";
    if (!Number.isInteger(qty) || qty < 1 || qty > s.available) bad.qty = `Enter a number from 1 to ${s.available}.`;
    if (purpose.length < 4) bad.purpose = "Say briefly what it's for.";
    setErr(bad);
    if (p && !Object.keys(bad).length && borrow({ equipmentId: id, qty, purpose, borrower: p.name, borrowerId: p.idNo, dueOn: iso(Number(f.get("days"))) })) onDone();
  };
  return (
    <form className="stack" onSubmit={submit} noValidate>
      {manage
        ? <Field label="Borrower" error={err.who}><select className="input" value={who} onChange={(e) => setWho(e.target.value)} aria-invalid={!!err.who}><option value="">Choose a person</option>{people.map((p) => <option key={p.idNo} value={p.idNo}>{p.name} ({p.idNo})</option>)}</select></Field>
        : <Field label="Student or staff ID"><input className="input" value={user!.idNo} readOnly /></Field>}
      <div className="two">
        <Field label="Quantity" error={err.qty}><input className="input" name="qty" type="number" min={1} max={s.available} defaultValue={1} aria-invalid={!!err.qty} /></Field>
        <Field label="Checkout duration"><select className="input" name="days" defaultValue="7"><option value="1">1 day</option><option value="3">3 days</option><option value="7">1 week</option><option value="14">2 weeks</option><option value="30">1 month</option></select></Field>
      </div>
      <Field label="Purpose" error={err.purpose}><textarea className="input" name="purpose" rows={3} placeholder="Course, project or thesis" aria-invalid={!!err.purpose} /></Field>
      <button className="btn primary">{manage ? "Issue equipment" : "Send request"}</button>
      {!manage && <p className="hint">Lab staff approve requests before you collect the equipment.</p>}
    </form>
  );
}

export function ReportForm({ id, onDone }: { id: string; onDone: () => void }) {
  const { user, reportDamage, requestJob } = useStore();
  const [kind, setKind] = useState<"damage" | "service">("damage"), [severity, setSeverity] = useState<Severity>("Medium"), [err, setErr] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), description = String(f.get("description")).trim();
    if (description.length < 8) return setErr("Describe the problem in a few words.");
    const ok = kind === "damage" ? reportDamage({ equipmentId: id, severity, description }) : requestJob({ equipmentId: id, type: f.get("type") as JobType, priority: severity, description });
    if (ok) onDone();
  };
  return (
    <form className="stack" onSubmit={submit} noValidate>
      {canRequestJob(user!.role) && <Segments label="What do you need?" value={kind} onChange={setKind} options={[["damage", "Report damage"], ["service", "Request maintenance"]]} />}
      {kind === "service" && <Field label="Type of work"><select className="input" name="type"><option>Servicing</option><option>Calibration</option><option>Repair</option></select></Field>}
      <Segments label={kind === "damage" ? "How serious is it?" : "Priority"} value={severity} onChange={setSeverity} options={[["Low", "Low"], ["Medium", "Medium"], ["High", "High"]]} />
      <Field label="Description" error={err}><textarea className="input" name="description" rows={4} aria-invalid={!!err} placeholder={kind === "damage" ? "What happened, and what stopped working?" : "What needs doing?"} /></Field>
      <button className="btn primary">{kind === "damage" ? "Report damage" : "Request maintenance"}</button>
      <p className="hint">One unit is taken out of service until this is resolved.</p>
    </form>
  );
}

export function Segments<V extends string>({ label, value, onChange, options }: { label: string; value: V; onChange: (v: V) => void; options: [V, string][] }) {
  return <fieldset className="field"><legend className="label">{label}</legend><div className="segments">{options.map(([v, text]) =>
    <label key={v}><input type="radio" name={label} value={v} checked={v === value} onChange={() => onChange(v)} /><span>{text}</span></label>)}</div></fieldset>;
}
