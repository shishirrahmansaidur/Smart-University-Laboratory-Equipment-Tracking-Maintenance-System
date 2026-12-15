"use client";
import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { LABS } from "@/lib/labs";
import type { Equipment } from "@/lib/types";
import { Thumb } from "./Station";

export function PageHead({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return <header className="page-head"><div><h1>{title}</h1><p>{text}</p></div>{children && <div className="actions">{children}</div>}</header>;
}
export function LabSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <select className="input lab-select" aria-label="Filter by lab" value={value} onChange={(e) => onChange(e.target.value)}><option value="">All labs</option>{LABS.map((l) => <option key={l.id} value={l.id}>{l.tab}</option>)}</select>;
}
export function SearchBox({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return <label className="search"><Search size={16} aria-hidden /><input type="search" value={value} aria-label={label} placeholder={label} onChange={(e) => onChange(e.target.value)} /></label>;
}
export function Filter<V extends string>({ value, onChange, options }: { value: V; onChange: (v: V) => void; options: [V, string, number?][] }) {
  return <div className="filter" role="group" aria-label="Show">{options.map(([v, text, n]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => onChange(v)}>{text}{n !== undefined && <span>{n}</span>}</button>)}</div>;
}
export function EqCell({ eq, sub, onOpen }: { eq: Equipment; sub?: string; onOpen: () => void }) {
  return <button type="button" className="eq-cell" onClick={onOpen}><span className="eq-thumb"><Thumb kind={eq.kind} /></span><span><strong>{eq.name}</strong><span>{sub ?? `#${eq.id}, ${eq.room}`}</span></span></button>;
}
export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return <div className="empty-box"><h2>{title}</h2><p>{text}</p>{children}</div>;
}
export const matches = (q: string, ...fields: string[]) => q.trim().toLowerCase().split(/\s+/).every((w) => fields.join(" ").toLowerCase().includes(w));
