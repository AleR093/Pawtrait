"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { STYLES } from "@/lib/styles";

const FAQ = [
  ["Is the preview really free?", "Yes. Upload a photo, pick a style, and get a preview in seconds. No signup."],
  ["Which photo works best?", "A clear, well-lit photo where your pet's face is visible."],
  ["How long does it take?", "Usually 10–30 seconds per preview."],
];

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
  const [after, setAfter] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [file, setFile] = useState<File>();
  const [drag, setDrag] = useState(false);
  const style = STYLES.find((s) => s.id === styleId)!;

  async function run(f: File, sid: string) {
    setBusy(true); setError(undefined); setAfter(undefined);
    try {
      const body = new FormData();
      const small = await shrink(f);
      if (small.size > MAX_UPLOAD) throw new Error("Photo too large (max 4 MB).");
      body.set("file", small, "pet.jpg");
      body.set("style", sid);
      const res = await fetch("/api/generate", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setAfter(json.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function pick(f?: File) {
    if (!f) return;
    if (!TYPES.includes(f.type)) return setError("Use a JPEG, PNG or WebP photo.");
    if (f.size > MAX_PICK) return setError("Photo too large (max 25 MB).");
    if (before) URL.revokeObjectURL(before);
    setFile(f); setBefore(URL.createObjectURL(f));
    run(f, styleId);
  }

  function choose(id: string) {
    setStyleId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (file) run(file, id);
  }

  return (
    <>
      <SiteHeader />

      <main id="top">
        <section className="hero">
          <p className="eyebrow">Custom pet portraits · AI preview</p>
          <h1>Your pet, made <em>timeless.</em></h1>
          <p className="sub">Free preview in seconds. No signup required.</p>

          <div
            className={`drop ${drag ? "drag" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
          >
            {before ? (
              <div className="ba">
                <figure><img src={before} alt="Your pet" /><figcaption>Before</figcaption></figure>
                <span>→</span>
                <figure className={busy ? "loading" : ""}>
                  {after ? <img src={after} alt={`${style.name} portrait`} /> : <div className="ph">{busy ? "Painting…" : ""}</div>}
                  <figcaption>After</figcaption>
                </figure>
              </div>
            ) : (
              <>
                <span className="up"><Upload /></span>
                <strong>Drop your pet's photo here</strong>
                <small>A clear, well-lit photo works best</small>
              </>
            )}
            {error && <p className="err" role="alert">{error}</p>}
            <div className="row">
              <button className="btn" disabled={busy} onClick={() => input.current?.click()}>
                <Upload /> {before ? "Change photo" : "Choose Photo"}
              </button>
              {after && <a className="btn ghost" href={after} target="_blank" rel="noreferrer" download>Open full size</a>}
            </div>
            <input ref={input} type="file" accept={TYPES.join(",")} hidden onChange={(e) => pick(e.target.files?.[0])} />
          </div>

          <p className="fine">
            Al subir tu foto aceptas los <Link href="/terminos">Términos</Link> y la <Link href="/privacidad">Política de privacidad</Link>.
            Tu foto se procesa con IA de terceros (fal.ai).
          </p>

          <p className="now">
            <Palette /> Currently rendering: <b>{style.name}</b>
            <a href="#styles">Browse all styles →</a>
          </p>

          {!before && (
            <div className="pair">
              <figure><img src="/examples/pug.jpg" alt="Pug photo" /><figcaption>Before</figcaption></figure>
              <span>→</span>
              <figure><img src="/styles/royal.jpg" alt="Pug as a royal portrait" /><figcaption>After</figcaption></figure>
            </div>
          )}
        </section>

        <section id="styles" className="gallery">
          <h2>The Style Gallery</h2>
          <p className="sub">Every style — preview any with your pet, free in seconds</p>
          <div className="grid">
            {STYLES.map((s) => (
              <button key={s.id} className={`card ${s.id === styleId ? "on" : ""}`} onClick={() => choose(s.id)}>
                <span className="frame">
                  <img src={`/styles/${s.id}.jpg`} alt={`${s.name} example`} loading="lazy" />
                  <i>Try this style</i>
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
