"use client";
import { resetConsent } from "@/lib/consent";

export default function CookieSettings({ className }: { className?: string }) {
  return <button className={className} onClick={resetConsent}>Configurar cookies</button>;
}
