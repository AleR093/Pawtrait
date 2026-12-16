"use client";
import Link from "next/link";
import { saveConsent, useConsent } from "@/lib/consent";

export default function CookieBanner() {
  const { ready, consent } = useConsent();
  if (!ready || consent) return null;
  return (
    <div className="consent" role="dialog" aria-label="Preferencias de cookies">
      <p>
        Guardamos en tu dispositivo lo necesario para que el sitio funcione (tema y esta decisión). Con tu permiso también
        usaríamos cookies opcionales, por ejemplo para medir visitas. Si las rechazas, todo funciona igual.{" "}
        <Link href="/cookies">Más información</Link>
      </p>
      <div className="row">
        <button className="btn ghost" onClick={() => saveConsent(false)}>Rechazar no esenciales</button>
        <button className="btn ghost" onClick={() => saveConsent(true)}>Aceptar</button>
      </div>
    </div>
  );
}
