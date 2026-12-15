"use client";
import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { isOverdue, statsFor, useStore } from "@/lib/store";
import { homeLab } from "@/lib/departments";
import { fmtDate } from "@/lib/seed";
import { canManage } from "@/lib/roles";
import type { Condition, Loan } from "@/lib/types";
import { EquipmentDrawer, Segments, type DrawerTab } from "@/components/EquipmentDrawer";
import { Field, Modal, Tag } from "@/components/ui";
import { Empty, EqCell, Filter, LabSelect, matches, PageHead, SearchBox } from "@/components/parts";

type Show = "requested" | "issued" | "overdue" | "closed";
export default function Issues() {
  const { data, user, decideLoan } = useStore(), manage = canManage(user!.role);
  const [lab, setLab] = useState(""), [q, setQ] = useState(""), [show, setShow] = useState<Show>(manage ? "requested" : "issued"), [open, setOpen] = useState<{ id: string; tab: DrawerTab } | null>(null), [back, setBack] = useState<Loan | null>(null);
  const eq = (id: string) => data!.equipment.find((e) => e.id === id)!;
  const base = data!.loans.filter((l) => (manage || l.borrowerId === user!.idNo) && (!lab || eq(l.equipmentId).labId === lab) && matches(q, l.borrower, l.borrowerId, l.id, eq(l.equipmentId).name, l.equipmentId));
  const is = (l: Loan, s: Show) => (s === "overdue" ? isOverdue(l) : s === "closed" ? l.status === "returned" || l.status === "rejected" : l.status === s), n = (s: Show) => base.filter((l) => is(l, s)).length;
  const list = base.filter((l) => is(l, show)).sort((a, b) => (show === "closed" ? (b.returnedOn ?? b.requestedOn).localeCompare(a.returnedOn ?? a.requestedOn) : a.dueOn.localeCompare(b.dueOn)));
  const start = () => { const inLab = data!.equipment.filter((e) => e.labId === (lab || homeLab(user!.departmentId)) && !e.retired); const pick = inLab.find((e) => statsFor(data!, e).available) ?? inLab[0]; if (pick) setOpen({ id: pick.id, tab: "borrow" }); };
  return (
    <>
      <PageHead title="Issue and return" text={manage ? "Approve requests, hand equipment over and receive it back." : "Everything you've requested or borrowed."}><button type="button" className="btn primary" onClick={start}><Plus size={17} />{manage ? "Issue equipment" : "Request equipment"}</button></PageHead>
      <div className="toolbar"><SearchBox value={q} onChange={setQ} label={manage ? "Search person, ID or equipment" : "Search equipment"} /><LabSelect value={lab} onChange={setLab} /><Filter value={show} onChange={setShow} options={[["requested", "Requests", n("requested")], ["issued", "On loan", n("issued")], ["overdue", "Overdue", n("overdue")], ["closed", "Closed", n("closed")]]} /></div>
      {list.length ? <div className="panel table-wrap"><table><thead><tr><th>Equipment</th>{manage && <th>Borrower</th>}<th>Qty</th><th>Purpose</th><th>{show === "closed" ? "Closed" : "Due back"}</th><th>Status</th>{manage && show !== "closed" && <th><span className="sr">Actions</span></th>}</tr></thead>
        <tbody>{list.map((l) => <tr key={l.id}><td><EqCell eq={eq(l.equipmentId)} sub={`${l.id}, #${l.equipmentId}`} onOpen={() => setOpen({ id: l.equipmentId, tab: "details" })} /></td>{manage && <td data-label="Borrower"><span className="two-line"><strong>{l.borrower}</strong><span>{l.borrowerId}</span></span></td>}<td data-label="Quantity" className="num">{l.qty}</td><td data-label="Purpose">{l.purpose}</td><td data-label={show === "closed" ? "Closed" : "Due back"} className="num">{show === "closed" ? (l.returnedOn ? fmtDate(l.returnedOn) : "Not issued") : fmtDate(l.dueOn)}</td><td data-label="Status"><Tag k={isOverdue(l) ? "overdue" : l.status} /></td>
          {manage && show !== "closed" && <td><div className="actions">{l.status === "requested" ? <><button type="button" className="btn small primary" onClick={() => decideLoan(l.id, true)}>Issue</button><button type="button" className="btn small" onClick={() => decideLoan(l.id, false)}>Decline</button></> : <button type="button" className="btn small" onClick={() => setBack(l)}>Receive return</button>}</div></td>}</tr>)}</tbody></table></div>
        : <Empty title={{ requested: "No requests waiting", issued: "Nothing on loan", overdue: "Nothing is overdue", closed: "No closed loans yet" }[show]} text={manage ? "Records appear here as equipment moves." : "Request equipment to see it here."} />}
      {open && <EquipmentDrawer key={open.id + open.tab} id={open.id} tab={open.tab} onClose={() => setOpen(null)} />}
      {back && <ReturnForm loan={back} name={eq(back.equipmentId).name} onClose={() => setBack(null)} />}
    </>
  );
}

function ReturnForm({ loan, name, onClose }: { loan: Loan; name: string; onClose: () => void }) {
  const { returnLoan } = useStore();
  const [condition, setCondition] = useState<Condition>("Good"), [err, setErr] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const note = String(new FormData(e.currentTarget).get("note") ?? "").trim();
    if (condition === "Damaged" && note.length < 8) return setErr("Describe the damage in a few words.");
    if (returnLoan(loan.id, condition, note)) onClose();
  };
  return <Modal title="Receive return" onClose={onClose}><p className="muted">{loan.qty} × {name} from {loan.borrower} ({loan.borrowerId}), due {fmtDate(loan.dueOn)}.</p>
    <form className="stack" onSubmit={submit} noValidate><Segments label="Condition on return" value={condition} onChange={setCondition} options={[["Excellent", "Excellent"], ["Good", "Good"], ["Fair", "Fair"], ["Damaged", "Damaged"]]} />
      {condition === "Damaged" && <Field label="What's damaged?" error={err} hint="This opens a damage report and keeps one unit out of service."><textarea className="input" name="note" rows={3} aria-invalid={!!err} /></Field>}
      <button className="btn primary">Confirm return</button></form></Modal>;
}
