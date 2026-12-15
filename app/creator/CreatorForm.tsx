"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Field } from "@/components/ui";
import { Password } from "@/components/Password";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function CreatorForm() {
  const { setUpCreator } = useStore(), router = useRouter();
  const [err, setErr] = useState<Record<string, string>>({}), [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), get = (k: string) => String(f.get(k)), bad: Record<string, string> = {};
    if (get("name").trim().length < 2) bad.name = "Enter your full name.";
    if (!EMAIL.test(get("email").trim())) bad.email = "Enter a valid email address.";
    if (get("password").length < 8) bad.password = "Use at least 8 characters.";
    if (!get("code").trim()) bad.code = "Enter the setup code.";
    setErr(bad); if (Object.keys(bad).length) return;
    setBusy(true);
    const no = await setUpCreator({ name: get("name"), email: get("email"), password: get("password"), code: get("code") });
    setBusy(false);
    if (no) setErr({ [no.field]: no.text }); else router.replace("/dashboard/platform");
  };
  return (
    <div className="auth creator">
      <form onSubmit={submit} noValidate>
        <h1>Creator setup</h1>
        <p className="muted">This creates the Super Admin account. Already have one? Enter the code again to set a new password.</p>
        <Field label="Full name" error={err.name}><input className="input" name="name" autoComplete="name" aria-invalid={!!err.name} /></Field>
        <Field label="Email" error={err.email}><input className="input" name="email" type="email" autoComplete="username" aria-invalid={!!err.email} /></Field>
        <Password name="password" label="New password" error={err.password} hint="Use at least 8 characters." autoComplete="new-password" />
        <Field label="Setup code" error={err.code}><input className="input" name="code" autoComplete="off" spellCheck={false} aria-invalid={!!err.code} /></Field>
        <button className="btn primary" disabled={busy}>{busy ? "Checking…" : "Continue as Super Admin"}</button>
        <p className="auth-foot"><Link className="link" href="/">Back to sign in</Link></p>
      </form>
    </div>
  );
}
