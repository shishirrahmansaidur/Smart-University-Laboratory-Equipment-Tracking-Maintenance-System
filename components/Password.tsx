"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Field } from "@/components/ui";

export function Password({ name, label, error, hint, autoComplete }: { name: string; label: string; error?: string; hint?: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return <div className="pw"><Field label={label} error={error} hint={hint}><input className="input" name={name} type={show ? "text" : "password"} autoComplete={autoComplete} aria-invalid={!!error} /></Field>
    <button type="button" className="pw-eye" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>;
}
