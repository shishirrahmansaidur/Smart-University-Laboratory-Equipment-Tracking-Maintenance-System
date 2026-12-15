"use client";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import { labTotals, statsFor, useStore } from "@/lib/store";
import { LABS } from "@/lib/labs";
import { homeLab } from "@/lib/departments";
import { canBorrow, canManage, ROLES } from "@/lib/roles";
import { HealthBadge, RequireUser, ThemeButton, WorkspaceDialog } from "@/components/ui";
import { hotspot, Station, Thumb } from "@/components/Station";
import { EquipmentDrawer, type DrawerTab } from "@/components/EquipmentDrawer";
import "./labs.css";

export default function LabsPage() {
  const { user } = useStore();
  return <RequireUser><Explorer key={`${user?.universityId}/${user?.departmentId}`} /></RequireUser>;
}

const N = LABS.length;
/** Shortest signed distance around the ring, so the carousel never runs out of neighbours. */
const distance = (i: number, active: number) => ((i - active + N + Math.floor(N / 2)) % N) - Math.floor(N / 2);

function Explorer() {
  const { data, user } = useStore();
  const [active, setActive] = useState(() => LABS.findIndex((l) => l.id === homeLab(user!.departmentId)));
  const [spot, setSpot] = useState(false), [hot, setHot] = useState<string | null>(null), [flash, setFlash] = useState(false);
  const [drawer, setDrawer] = useState<{ id: string; tab: DrawerTab } | null>(null), [place, setPlace] = useState(false);
  const drag = useRef<{ x: number; moved: boolean } | null>(null), pills = useRef<HTMLDivElement>(null);
  const lab = LABS[active], order = (id: string) => (lab.slots.findIndex((s) => s.equipmentId === id) + 99) % 99;
  const items = data!.equipment.filter((e) => e.labId === lab.id && !e.retired).sort((a, b) => order(a.id) - order(b.id));
  const borrows = canBorrow(user!.role);

  const focus = useCallback((i: number) => { setActive(((i % N) + N) % N); setHot(null); }, []);
  const busy = !!drawer || place;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (busy) return;
      if (e.key === "Escape") { setSpot(false); setHot(null); }
      if (!spot && e.key === "ArrowRight") focus(active + 1);
      if (!spot && e.key === "ArrowLeft") focus(active - 1);
    };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [active, busy, focus, spot]);
  useEffect(() => {
    const box = pills.current, el = box?.children[active] as HTMLElement | undefined;
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  const down = (e: PointerEvent) => { if (!spot) drag.current = { x: e.clientX, moved: false }; };
  const up = (e: PointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 45) { d.moved = true; focus(active + (dx < 0 ? 1 : -1)); }
    setTimeout(() => { drag.current = null; }, 0);
  };
  const pickStation = (i: number) => { if (drag.current?.moved) return; if (i !== active) focus(i); else setSpot(true); };
  const cta = () => { const id = hot ?? items.find((e) => statsFor(data!, e).available > 0)?.id ?? items[0]?.id; if (id) setDrawer({ id, tab: borrows ? "borrow" : "report" }); };

  return (
    <main className={`labs ${spot ? "is-spot" : ""}`}>
      <header className="labs-top">
        <div className="labs-title">
          {spot ? <button type="button" className="back" onClick={() => { setSpot(false); setHot(null); }}><ArrowLeft size={22} />Back to Labs</button> : <h1>Explore Labs.</h1>}
          <p>{spot ? lab.name : lab.focus}</p>
        </div>
        <nav className="labs-nav" aria-label="Account">
          <button type="button" className="who" onClick={() => setPlace(true)} title="Change university or department"><strong>{user!.departmentName}, {ROLES[user!.role].label}</strong><span>{user!.universityName}</span></button>
          {canManage(user!.role) && <Link href="/dashboard/equipment?new=1" className="nav-link only-wide">Register equipment</Link>}
          <ThemeButton className="nav-link" />
          <Link href="/dashboard" className="nav-link"><LayoutGrid size={15} />Dashboard</Link>
        </nav>
      </header>
      <div className="pills" ref={pills} role="group" aria-label="Labs" hidden={spot}>
        {LABS.map((l, i) => <button type="button" key={l.id} aria-pressed={i === active} onClick={() => focus(i)}>{l.tab.replace(" Lab", "")}<span className="tab-lab"> Lab</span></button>)}
      </div>

      <div className="stage" onPointerDown={down} onPointerUp={up} onPointerCancel={() => { drag.current = null; }}>
        {LABS.map((l, i) => {
          const d = distance(i, active), t = labTotals(data!, l.id), here = d === 0, far = Math.abs(d) > 2;
          return (
            <div key={l.id} className="station" data-d={Math.min(Math.abs(d), 3)} style={{ "--d": d } as React.CSSProperties} aria-hidden={far || (spot && !here) || undefined} inert={far || (spot && !here)}>
              <button type="button" className="station-btn" onClick={() => pickStation(i)} disabled={spot} aria-label={here ? `Inspect ${l.name}` : `Go to ${l.name}`}><Station lab={l} equipment={data!.equipment} /></button>
              {here && spot && l.slots.map((s) => {
                const eq = data!.equipment.find((e) => e.id === s.equipmentId); if (!eq || eq.retired) return null;
                const p = hotspot(s, eq.kind), on = hot === eq.id, st = statsFor(data!, eq);
                return (
                  <div key={eq.id} className={`hotspot ${on ? "on" : ""} ${p.x > 50 ? "to-left" : ""}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} onMouseEnter={() => setHot(eq.id)} onMouseLeave={() => setHot(null)}>
                    <button type="button" className="pin" aria-label={`${eq.name}, ${st.available} of ${st.total} available`} aria-expanded={on} onFocus={() => setHot(eq.id)} onClick={() => setHot(eq.id)} />
                    {on && <div className="tip"><strong>{eq.name}</strong><span className="tip-id">#{eq.id}</span><HealthBadge s={st} count /><button type="button" onClick={() => setDrawer({ id: eq.id, tab: "details" })}>{borrows ? "Issue / Inspect" : "Inspect"} <ArrowRight size={13} /></button></div>}
                  </div>
                );
              })}
              {here && <p className="station-label"><span>{l.name}</span><b>{t.available}/{t.total} available</b></p>}
            </div>
          );
        })}
        {!spot && <><button type="button" className="step prev" aria-label="Previous lab" onClick={() => focus(active - 1)}><ChevronLeft size={20} /></button><button type="button" className="step next" aria-label="Next lab" onClick={() => focus(active + 1)}><ChevronRight size={20} /></button></>}
      </div>

      <aside className={`rail ${flash ? "flash" : ""}`} aria-label={`Equipment in ${lab.name}`}>
        <button type="button" className="rail-title" onClick={() => { setFlash(true); setTimeout(() => setFlash(false), 900); }}>In This Lab ({items.length} items)</button>
        <div className="rail-list">
          {items.slice(0, 4).map((e) => { const st = statsFor(data!, e); return (
            <button type="button" key={e.id} className={`rail-card ${hot === e.id ? "on" : ""}`} onMouseEnter={() => setHot(e.id)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(e.id)} onBlur={() => setHot(null)} onClick={() => setDrawer({ id: e.id, tab: "details" })}>
              <span className="rail-thumb"><Thumb kind={e.kind} /></span><span className="rail-text"><strong>{e.short}</strong><span><i className={`dot ${st.status}`} />{st.available} / {st.total} avail</span></span>
            </button>); })}
          {items.length > 4 && <Link className="rail-more" href={`/dashboard/availability?lab=${lab.id}`}>See all {items.length}</Link>}
        </div>
      </aside>

      <button type="button" className="cta" onClick={cta}>{borrows ? "ISSUE LAB EQUIPMENT" : "REPORT A PROBLEM"} <ArrowRight size={14} /></button>
      {drawer && <EquipmentDrawer id={drawer.id} tab={drawer.tab} onClose={() => setDrawer(null)} />}
      {place && <WorkspaceDialog onClose={() => { setPlace(false); }} />}
    </main>
  );
}
