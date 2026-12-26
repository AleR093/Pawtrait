"use client";
import type { Session } from "@supabase/auth-js";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import OrderPanel from "@/components/OrderPanel";
import Protected from "@/components/Protected";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { auth, signInWithGoogle } from "@/lib/auth";
import { STYLES } from "@/lib/styles";

const FAQ = [
  ["¿Cuántas vistas previas tengo?", "Tienes 3 generaciones. Cada una se recupera 3 días después de usarla. Si una falla, no se descuenta."],
  ["¿Qué foto funciona mejor?", "Una foto clara y con buena luz donde se vea la cara de tu mascota."],
  ["¿Cuánto tarda?", "Normalmente 10–30 segundos por generación."],
  ["¿Cómo pido mi cuadro?", "Cuando te guste el resultado, elige un tamaño y se abre WhatsApp con tu pedido listo. El pago y la entrega los coordinamos por ahí."],
  ["¿Cuánto cuesta el envío?", "Gran San Salvador $3 y resto del país $5, se suma al precio del cuadro. El tiempo de entrega lo confirmamos por WhatsApp."],
  ["¿La marca de agua sale en el cuadro?", "No. Solo aparece en la vista previa."],
];

type Credits = { left: number; total: number; resetAt: string | null };
const when = (iso: string) => new Date(iso).toLocaleString("es-SV", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
const token = async () => (await auth().getSession()).data.session?.access_token;

// Types the browser can decode; shrink() re-encodes everything to JPEG, which is all the server accepts.
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
const MAX_PICK = 25 * 1024 * 1024; // original file, before downscaling
const MAX_UPLOAD = 4 * 1024 * 1024; // matches the server limit

// Downscale before upload: keeps the request under Vercel's body limit and speeds up the model.
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1536 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("encode"))), "image/jpeg", 0.9));
}

export default function Home() {
  const input = useRef<HTMLInputElement>(null);
  const [styleId, setStyleId] = useState(STYLES[0].id);
  const [before, setBefore] = useState<string>();
  const [after, setAfter] = useState<{ url: string; style: string }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [file, setFile] = useState<File>();
  const [drag, setDrag] = useState(false);
  const [session, setSession] = useState<Session | null>(); // undefined while the stored session loads
  const [credits, setCredits] = useState<Credits>();
  const style = STYLES.find((s) => s.id === styleId)!;

  useEffect(() => {
    const { data } = auth().onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  async function loadCredits() {
    const t = await token();
    if (!t) return setCredits(undefined);
    const res = await fetch("/api/generate", { headers: { authorization: `Bearer ${t}` } });
    if (res.ok) setCredits(await res.json());
  }
  useEffect(() => { loadCredits(); }, [session?.user.id]);

  async function generate() {
    if (!file) return;
    setBusy(true); setError(undefined); setAfter(undefined);
    try {
      const t = await token();
      if (!t) throw new Error("Tu sesión venció. Vuelve a entrar.");
      const body = new FormData();
      const small = await shrink(file);
      if (small.size > MAX_UPLOAD) throw new Error("La foto es muy grande (máx. 4 MB).");
      body.set("file", small, "pet.jpg");
      body.set("style", styleId);
      const res = await fetch("/api/generate", { method: "POST", body, headers: { authorization: `Bearer ${t}` } });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setAfter({ url: json.url, style: style.name });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Algo salió mal.");
    } finally {
      setBusy(false);
      loadCredits();
    }
  }

  function pick(f?: File) {
    if (!f) return;
    if (!TYPES.includes(f.type)) return setError("Usa una foto JPEG, PNG o WebP.");
    if (f.size > MAX_PICK) return setError("La foto es muy grande (máx. 25 MB).");
    if (before) URL.revokeObjectURL(before);
    setFile(f); setBefore(URL.createObjectURL(f)); setAfter(undefined); setError(undefined);
  }

  function choose(id: string) {
    setStyleId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function login() {
    const { error } = await signInWithGoogle();
    if (error) setError(error.message);
  }

  async function logout() {
    await auth().signOut();
    setAfter(undefined); setCredits(undefined);
  }

  return (
    <>
      <SiteHeader />

      <main id="top">
        <section className="hero">
          <p className="eyebrow">Retratos personalizados de mascotas · Vista previa con IA</p>
          <h1>Tu mascota, hecha <em>atemporal.</em></h1>
          <p className="sub">3 generaciones gratis. Elige tu estilo, genera y pide tu cuadro por WhatsApp.</p>

          {session === null && (
            <div className="drop">
              <strong>Entra para generar tu retrato</strong>
              <small>Así cuidamos tus 3 generaciones gratis</small>
              <div className="row">
                <button className="btn" onClick={login}>Entrar con Google</button>
              </div>
              {error && <p className="err" role="alert">{error}</p>}
            </div>
          )}

          {session && (
            <>
              <p className="credits">
                <span className="dots" aria-hidden>
                  {Array.from({ length: credits?.total ?? 3 }, (_, i) => <i key={i} className={i < (credits?.left ?? 0) ? "on" : ""} />)}
                </span>
                {credits ? `${credits.left} de ${credits.total} generaciones` : "Cargando…"}
                {credits?.resetAt && ` · vuelve una el ${when(credits.resetAt)}`}
                <span className="who">{session.user.email} · <button className="linkbtn" onClick={logout}>Salir</button></span>
              </p>

              <div
                className={`drop ${drag ? "drag" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
              >
                {before ? (
                  <div className="ba">
                    <figure><img src={before} alt="Tu mascota" /><figcaption>Antes</figcaption></figure>
                    <span>→</span>
                    <figure className={busy ? "loading" : ""}>
                      {after ? <Protected src={after.url} alt={`Retrato ${after.style}`} /> : <div className="ph">{busy ? "Pintando…" : "Tu retrato"}</div>}
                      <figcaption>Después</figcaption>
                    </figure>
                  </div>
                ) : (
                  <>
                    <span className="up"><Upload /></span>
                    <strong>Suelta aquí la foto de tu mascota</strong>
                    <small>Una foto clara y con buena luz funciona mejor</small>
                  </>
                )}
                {error && <p className="err" role="alert">{error}</p>}
                <div className="row">
                  <button className={`btn ${before ? "ghost" : ""}`} disabled={busy} onClick={() => input.current?.click()}>
                    <Upload /> {before ? "Cambiar foto" : "Elegir foto"}
                  </button>
                  {before && (
                    <button className="btn" disabled={busy || !credits?.left} onClick={generate}>
                      {busy ? "Generando…" : `Generar (usa 1 de ${credits?.left ?? "…"})`}
                    </button>
                  )}
                </div>
                <input ref={input} type="file" accept={TYPES.join(",")} hidden onChange={(e) => pick(e.target.files?.[0])} />
              </div>
            </>
          )}

          <p className="fine">
            Al subir tu foto aceptas los <Link href="/terminos">Términos</Link> y la <Link href="/privacidad">Política de privacidad</Link>.
            Tu foto se procesa con IA de terceros (fal.ai).
          </p>

          <p className="now">
            <Palette /> Estilo elegido: <b>{style.name}</b>
            <a href="#styles">Ver todos los estilos →</a>
          </p>

          {after && <OrderPanel url={after.url} style={after.style} />}

          {!before && (
            <div className="pair">
              <figure><img src="/examples/pug.jpg" alt="Foto de un pug" /><figcaption>Antes</figcaption></figure>
              <span>→</span>
              <figure><img src="/styles/royal.jpg" alt="Pug como retrato real" /><figcaption>Después</figcaption></figure>
            </div>
          )}
        </section>

        <section id="styles" className="gallery">
          <h2>Galería de estilos</h2>
          <p className="sub">Elige un estilo y luego dale a Generar con la foto de tu mascota</p>
          <div className="grid">
            {STYLES.map((s) => (
              <button key={s.id} className={`card ${s.id === styleId ? "on" : ""}`} onClick={() => choose(s.id)}>
                <span className="frame">
                  <img src={`/styles/${s.id}.jpg`} alt={`Ejemplo ${s.name}`} loading="lazy" />
                  <i>Elegir este estilo</i>
                </span>
                <b>{s.name}</b>
                <small>{s.tagline}</small>
              </button>
            ))}
          </div>
        </section>

        <section id="faq" className="faq">
          <h2>FAQ</h2>
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

const Upload = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
  </svg>
);
const Palette = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.2-1.6-.4-1 .3-2.4 1.5-2.4H17a4 4 0 0 0 4-4c0-5-4-10-9-10z" />
    <circle cx="7.5" cy="11" r="1" /><circle cx="10.5" cy="7" r="1" /><circle cx="15" cy="7.5" r="1" />
  </svg>
);
