"use client";
import Script from "next/script";
import { useConsent } from "@/lib/consent";

// The only place for optional third-party scripts (analytics, pixels). They load after the visitor accepts, never before.
// Also allow each origin in next.config.ts (script-src / connect-src), or the CSP will block it.
const OPTIONAL: { id: string; src: string }[] = [
  // [COMPLETAR: p. ej. { id: "analytics", src: "https://example.com/script.js" }]
];

export default function ConsentScripts() {
  const { consent } = useConsent();
  if (!consent?.optional) return null;
  return <>{OPTIONAL.map((s) => <Script key={s.id} id={s.id} src={s.src} strategy="afterInteractive" />)}</>;
}
