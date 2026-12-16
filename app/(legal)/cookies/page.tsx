import type { Metadata } from "next";
import Link from "next/link";
import CookieSettings from "@/components/CookieSettings";
import { LEGAL as L, fill } from "@/lib/legal";

export const metadata: Metadata = { title: "Política de cookies — Pawtrait" };

export default function Cookies() {
  return (
    <>
      <h1>Política de cookies</h1>
      <p className="upd">Última actualización: {L.updated}</p>
      <p>
        Usamos almacenamiento local de tu navegador (localStorage) y, si aceptas, podríamos usar cookies opcionales. Ahora mismo no
        usamos cookies HTTP propias.
      </p>

      <h2>Lo que usamos hoy</h2>
      <table>
        <thead><tr><th>Nombre</th><th>Para qué</th><th>Tipo</th><th>Duración</th></tr></thead>
        <tbody>
          <tr><td><code>theme</code></td><td>Recordar tema claro u oscuro. Solo se guarda si lo cambias.</td><td>Funcional (no requiere consentimiento)</td><td>Hasta que lo borres</td></tr>
          <tr><td><code>consent</code></td><td>Recordar tu decisión sobre cookies.</td><td>Esencial</td><td>Hasta que la cambies o la borres</td></tr>
        </tbody>
      </table>

      <h2>Cookies opcionales (analítica, publicidad)</h2>
      <p>
        No cargamos ningún script opcional hasta que pulsas &quot;Aceptar&quot;. Si rechazas, no se cargan. Opcionales en uso hoy:{" "}
        <mark>[COMPLETAR: ninguna. Si añades analítica o píxeles, lístalos aquí con nombre, proveedor, finalidad y duración]</mark>
      </p>

      <h2>Contenido de terceros</h2>
      <p>
        Los retratos se muestran desde el CDN de fal.ai. Al cargarlos, ese servidor recibe tu dirección IP. Más detalles en{" "}
        <Link href="/privacidad">Privacidad</Link>.
      </p>

      <h2>Cambiar tu decisión</h2>
      <p>
        <CookieSettings className="btn ghost" /> Puedes cambiarla cuando quieras. También puedes borrar los datos del sitio desde la
        configuración de tu navegador.
      </p>

      <h2>Contacto</h2>
      <p>{fill(L.email)}</p>
    </>
  );
}
