"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, Boxes, Building2, ChevronsUpDown, CircleGauge, FlaskConical, LogOut, Menu, RotateCcw, SearchCheck, TriangleAlert, Users, Wrench, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { canManage, isAdmin, PAGES, ROLES, type PageId } from "@/lib/roles";
import { UNIVERSITIES } from "@/lib/universities";
import { Modal, RequireUser, ThemeButton, WorkspaceDialog } from "@/components/ui";
import "./dash.css";

const ICONS: Record<PageId, typeof Boxes> = { overview: CircleGauge, availability: SearchCheck, equipment: Boxes, issues: ArrowLeftRight, damage: TriangleAlert, maintenance: Wrench, people: Users, platform: Building2 };

export default function DashboardLayout({ children }: { children: ReactNode }) { return <RequireUser><Shell>{children}</Shell></RequireUser>; }

function Shell({ children }: { children: ReactNode }) {
  const { user, data, signOut, resetData } = useStore(), path = usePathname();
  const [open, setOpen] = useState(false), [place, setPlace] = useState(false), [reset, setReset] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const role = ROLES[user!.role], page = (Object.keys(PAGES) as PageId[]).find((p) => PAGES[p].href === path) ?? "overview";
  const own = data!.loans.filter((l) => l.status === "requested").length, reports = data!.damage.filter((d) => d.status === "open").length, jobs = data!.jobs.filter((j) => j.status === "requested").length;
  const runs = canManage(user!.role);
  const counts: Partial<Record<PageId, number>> = { issues: runs ? own : 0, damage: runs || user!.role === "technician" ? reports : 0, maintenance: user!.role === "technician" || runs ? jobs : 0 };
  const short = UNIVERSITIES.find((u) => u.id === user!.universityId)?.short ?? user!.universityName.split(/\s+/).map((w) => w[0]).join("").slice(0, 4).toUpperCase();
  return (
    <div className="dash">
      <header className="dash-bar"><Link href="/dashboard" className="brand">UniLab Tracker</Link><div className="bar-tools"><ThemeButton className="icon-btn" size={19} /><button type="button" className="icon-btn" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button></div></header>
      <aside className={`side ${open ? "open" : ""}`}>
        <Link href="/dashboard" className="brand">UniLab Tracker</Link>
        <button type="button" className="place" onClick={() => setPlace(true)}><span className="place-badge">{short}</span><span className="place-text"><strong>{user!.universityName}</strong><span>{user!.departmentName}</span></span><ChevronsUpDown size={15} /></button>
        <nav aria-label="Main">
          <Link href="/labs" className="side-link labs-link"><FlaskConical size={18} />Explore labs</Link>
          {role.pages.map((p) => { const Icon = ICONS[p]; return <Link key={p} href={PAGES[p].href} className="side-link" aria-current={p === page ? "page" : undefined}><Icon size={18} />{PAGES[p].label}{!!counts[p] && <b aria-label={`${counts[p]} waiting`}>{counts[p]}</b>}</Link>; })}
        </nav>
        <div className="side-foot">
          <ThemeButton className="side-link" label size={16} />
          {isAdmin(user!.role) && <button type="button" className="side-link" onClick={() => setReset(true)}><RotateCcw size={16} />Restore sample data</button>}
          <div className="me"><div><strong>{user!.name}</strong><span>{role.label}, {user!.idNo}</span></div><button type="button" className="icon-btn" aria-label="Sign out" title="Sign out" onClick={signOut}><LogOut size={17} /></button></div>
        </div>
      </aside>
      <main className="dash-main" key={user!.universityId}>
        {role.pages.includes(page) ? children : <div className="panel blocked"><h1>This page isn&apos;t part of your role</h1><p className="muted">{role.label} accounts don&apos;t include the {PAGES[page].label} page. Ask your lab admin if you need it.</p><Link href="/dashboard" className="btn primary">Go to overview</Link></div>}
      </main>
      {place && <WorkspaceDialog onClose={() => setPlace(false)} />}
      {reset && <Modal title="Restore the sample data?" onClose={() => setReset(false)}><p className="muted">This removes every change made at {user!.universityName} on this device, including equipment you registered. It can&apos;t be undone.</p><div className="actions"><button type="button" className="btn primary" onClick={() => { resetData(); setReset(false); }}>Restore sample data</button><button type="button" className="btn" onClick={() => setReset(false)}>Keep my changes</button></div></Modal>}
    </div>
  );
}
