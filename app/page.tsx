"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { savedWorkspace, useStore } from "@/lib/store";
import { ROLE_ORDER, ROLES } from "@/lib/roles";
import type { Role } from "@/lib/types";
import { Field, PickField, Picker } from "@/components/ui";
import { Segments } from "@/components/EquipmentDrawer";
import "./auth.css";

type Mode = "in" | "up";
type Errors = Record<string, string>;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function AuthPage() {
  const { ready, user, demo } = useStore(), router = useRouter();
  const [mode, setMode] = useState<Mode>("in");
  const inPane = useRef<HTMLDivElement>(null), upPane = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready || !user) return;
    const next = sessionStorage.getItem("unilab:next"); sessionStorage.removeItem("unilab:next");
    router.replace(next?.startsWith("/") ? next : "/dashboard");
  }, [ready, user, router]);

  const go = (m: Mode) => {
    setMode(m);
    setTimeout(() => (m === "in" ? inPane : upPane).current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true }), 480);
  };

  return (
    <main className="auth-page">
      <div className="auth" data-mode={mode}>
        <div className="auth-tabs" role="group" aria-label="Choose a form">
          <button type="button" aria-pressed={mode === "in"} onClick={() => go("in")}>Sign in</button>
          <button type="button" aria-pressed={mode === "up"} onClick={() => go("up")}>Create account</button>
        </div>
        <div className="auth-pane pane-in" ref={inPane} inert={mode !== "in"}><SignIn onSwitch={() => go("up")} /></div>
        <div className="auth-pane pane-up" ref={upPane} inert={mode !== "up"}><SignUp onSwitch={() => go("in")} /></div>
        <div className="auth-leaf">
          <div className="auth-leaf-inner">
            <div className="leaf-msg msg-in" aria-hidden={mode !== "in"}>
              <p className="eyebrow">UNILAB TRACKER</p><p className="leaf-title">Welcome <em>back.</em></p>
              <p>Your lab instruments, active checkouts, and maintenance logs are right where you left them.</p>
            </div>
            <div className="leaf-msg msg-up" aria-hidden={mode !== "up"}>
              <p className="eyebrow">UNILAB TRACKER</p><p className="leaf-title">Start your <em>first session.</em></p>
              <p>One portal for equipment registration, instant issue &amp; return, damage reports, and lab availability.</p>
            </div>
          </div>
        </div>
      </div>
      <section className="demo" aria-label="Demo accounts">
        <p>Just looking? Open the demo as</p>
        <div>{ROLE_ORDER.map((r) => <button type="button" key={r} title={ROLES[r].does} onClick={() => demo(r)}>{ROLES[r].label}</button>)}</div>
      </section>
    </main>
  );
}

function Password({ name, label, error, hint, autoComplete }: { name: string; label: string; error?: string; hint?: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return <div className="pw"><Field label={label} error={error} hint={hint}><input className="input" name={name} type={show ? "text" : "password"} autoComplete={autoComplete} aria-invalid={!!error} /></Field>
    <button type="button" className="pw-eye" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>;
}

function SignIn({ onSwitch }: { onSwitch: () => void }) {
  const { signIn } = useStore();
  const [err, setErr] = useState<Errors>({}), [busy, setBusy] = useState(false), [forgot, setForgot] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), login = String(f.get("login")).trim(), password = String(f.get("password")), bad: Errors = {};
    if (!login) bad.login = "Enter your email or ID."; else if (login.includes("@") && !EMAIL.test(login)) bad.login = "Enter a valid email, like name@university.edu.";
    if (!password) bad.password = "Enter your password.";
    setErr(bad); if (Object.keys(bad).length) return;
    setBusy(true); const no = await signIn(login, password, f.get("keep") === "on"); setBusy(false);
    if (no) setErr({ password: no });
  };
  return (
    <form onSubmit={submit} noValidate>
      <h1>Sign in</h1>
      <Field label="University email or Student/Staff ID" error={err.login}><input className="input" name="login" autoComplete="username" aria-invalid={!!err.login} /></Field>
      <Password name="password" label="Password" error={err.password} autoComplete="current-password" />
      <div className="auth-row"><label className="check"><input type="checkbox" name="keep" defaultChecked />Keep me signed in</label><button type="button" className="link" aria-expanded={forgot} onClick={() => setForgot(!forgot)}>Forgot password?</button></div>
      {forgot && <p className="auth-note">Password reset isn&apos;t available in this version. You can create a new account or open a demo below.</p>}
      <button className="btn primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      <p className="auth-foot">New to UniLab? <button type="button" className="link" onClick={onSwitch}>Create an account</button></p>
    </form>
  );
}

function SignUp({ onSwitch }: { onSwitch: () => void }) {
  const { signUp, ready } = useStore();
  const [err, setErr] = useState<Errors>({}), [busy, setBusy] = useState(false), [role, setRole] = useState<Role>("student");
  const [uni, setUni] = useState({ id: "", name: "" }), [dept, setDept] = useState({ id: "", name: "" }), [pick, setPick] = useState<"university" | "department" | null>(null);
  useEffect(() => {
    if (!ready || !localStorage.getItem("unilab:workspace")) return;
    const w = savedWorkspace(); setUni({ id: w.universityId, name: w.universityName }); setDept({ id: w.departmentId, name: w.departmentName });
  }, [ready]);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), name = String(f.get("name")).trim(), email = String(f.get("email")).trim(), password = String(f.get("password")), bad: Errors = {};
    if (name.length < 2) bad.name = "Enter your full name.";
    if (!EMAIL.test(email)) bad.email = "Enter a valid email, like name@university.edu.";
    if (!uni.id) bad.uni = "Choose a university."; if (!dept.id) bad.dept = "Choose a department.";
    if (password.length < 8) bad.password = "Use at least 8 characters.";
    setErr(bad); if (Object.keys(bad).length) return;
    setBusy(true);
    const no = await signUp({ name, email, role, password, universityId: uni.id, universityName: uni.name, departmentId: dept.id, departmentName: dept.name });
    setBusy(false); if (no) setErr({ email: no });
  };
  return (
    <>
      <form onSubmit={submit} noValidate>
        <h2 className="auth-h">Create account</h2>
        <Field label="Full name" error={err.name}><input className="input" name="name" autoComplete="name" aria-invalid={!!err.name} /></Field>
        <Field label="University email" error={err.email}><input className="input" name="email" type="email" autoComplete="email" placeholder="name@university.edu" aria-invalid={!!err.email} /></Field>
        <div className="two">
          <PickField label="University" value={uni.name} placeholder="Choose" error={err.uni} onClick={() => setPick("university")} />
          <PickField label="Department" value={dept.name} placeholder="Choose" error={err.dept} onClick={() => setPick("department")} />
        </div>
        <Segments label="Role" value={role} onChange={setRole} options={[["student", "Student"], ["faculty", "Faculty"], ["staff", "Lab Staff"]]} />
        <Password name="password" label="Password" error={err.password} hint="Use 8+ characters or more." autoComplete="new-password" />
        <button className="btn primary" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
        <p className="auth-foot">Already have an account? <button type="button" className="link" onClick={onSwitch}>Sign in</button></p>
      </form>
      {pick && <Picker kind={pick} value={pick === "university" ? uni.id : dept.id} onClose={() => setPick(null)} onPick={(id, name) => (pick === "university" ? setUni : setDept)({ id, name })} />}
    </>
  );
}
