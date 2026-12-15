"use client";
import { useEffect, useState } from "react";
import { statsFor, useStore } from "@/lib/store";
import { labOf } from "@/lib/labs";
import { canBorrow, canManage } from "@/lib/roles";
import { EquipmentDrawer, type DrawerTab } from "@/components/EquipmentDrawer";
import { HealthBadge } from "@/components/ui";
import { Thumb } from "@/components/Station";
import { Empty, Filter, LabSelect, matches, PageHead, SearchBox } from "@/components/parts";

type Show = "all" | "available" | "none";
export default function Availability() {
  const { data, user, toast } = useStore();
  const [lab, setLab] = useState(""), [q, setQ] = useState(""), [show, setShow] = useState<Show>("all"), [open, setOpen] = useState<{ id: string; tab: DrawerTab } | null>(null);
  useEffect(() => { // Links from the labs page and from printed QR labels land here.
    const p = new URLSearchParams(location.search), item = p.get("item");
    setLab(p.get("lab") ?? "");
    if (item) { if (data!.equipment.some((e) => e.id === item)) setOpen({ id: item, tab: "details" }); else toast(`No equipment with the ID ${item} at this university.`, true); history.replaceState(null, "", location.pathname); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const base = data!.equipment.filter((e) => !e.retired && (!lab || e.labId === lab) && matches(q, e.name, e.id, e.short, e.room, e.specs)).map((e) => ({ e, s: statsFor(data!, e) }));
  const list = base.filter(({ s }) => show === "all" || (show === "available") === s.available > 0);
  return (
    <>
      <PageHead title="Equipment availability" text="Live counts for every item. They change as equipment is issued, returned, reported or repaired." />
      <div className="toolbar"><SearchBox value={q} onChange={setQ} label="Search equipment or asset ID" /><LabSelect value={lab} onChange={setLab} />
        <Filter value={show} onChange={setShow} options={[["all", "All", base.length], ["available", "Available", base.filter((x) => x.s.available > 0).length], ["none", "Unavailable", base.filter((x) => !x.s.available).length]]} /></div>
      {list.length ? <div className="cards">{list.map(({ e, s }) => (
        <article key={e.id} className="card"><button type="button" className="card-main" onClick={() => setOpen({ id: e.id, tab: "details" })}><span className="card-art"><Thumb kind={e.kind} /></span><strong>{e.name}</strong><span className="card-sub">#{e.id}, {labOf(e.labId).tab}, {e.room}</span></button>
          <div className="card-foot"><div><p><b>{s.available}</b> of {s.total}</p><HealthBadge s={s} /></div>
            {canBorrow(user!.role) && <button type="button" className="btn small" disabled={!s.available} onClick={() => setOpen({ id: e.id, tab: "borrow" })}>{canManage(user!.role) ? "Issue" : "Request"}</button>}</div></article>))}</div>
        : <Empty title="No equipment found" text="Try another word, lab or status."><button type="button" className="btn" onClick={() => { setQ(""); setLab(""); setShow("all"); }}>Clear filters</button></Empty>}
      {open && <EquipmentDrawer key={open.id + open.tab} id={open.id} tab={open.tab} onClose={() => setOpen(null)} />}
    </>
  );
}
