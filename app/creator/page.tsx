import type { Metadata } from "next";
import { CreatorForm } from "./CreatorForm";
import "../auth.css";

export const metadata: Metadata = { title: "Creator setup", robots: { index: false } };
export default function CreatorPage() { return <main className="auth-page"><CreatorForm /></main>; }
