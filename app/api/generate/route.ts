import { fal } from "@fal-ai/client";
import { STYLES } from "@/lib/styles";
import { claimGeneration, creditsUsed, finishGeneration, hit, ipHash, supabaseReady, userId } from "@/lib/supabase";

export const maxDuration = 60;

const MODEL = process.env.FAL_MODEL || "fal-ai/flux-pro/kontext";
const MAX_BYTES = 4 * 1024 * 1024; // Vercel function body limit is 4.5 MB
const IP_LIMIT = 5; // requests per IP per hour (valid or not, so junk can't be hammered either)
const CREDITS = 3; // generations per user...
const REFILL_DAYS = 3; // ...and each one comes back this many days after it was used
const DAILY_CAP = Number(process.env.GENERATE_DAILY_CAP) || 200; // fal calls per day, caps the worst-case bill

const fail = (error: string, status: number) => Response.json({ error }, { status });

// shortcut: fixed windows, so a burst can reach 2x the limit across a window edge; move to a sliding window if that ever matters.
// Fails closed: null means the counter store is down, and we refuse rather than let fal spend run unmetered.
const allow = (key: string, seconds: number, limit: number) =>
  hit(key, seconds, limit).catch((e) => {
    console.error("rate limit store failed", e);
    return null;
  });

// Signed-in user id from the Bearer token, or the Response to send back instead.
async function signedIn(req: Request): Promise<string | Response> {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return fail("Inicia sesión para generar.", 401);
  try {
    return (await userId(token)) ?? fail("Tu sesión venció. Vuelve a entrar.", 401);
  } catch (e) {
    console.error("auth check failed", e);
    return fail("Servicio no disponible.", 503);
  }
}

// Real format from magic bytes; the client's Content-Type is never trusted.
function sniff(b: Uint8Array): string | undefined {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  const tag = (from: number) => String.fromCharCode(...b.slice(from, from + 4));
  if (b.length > 12 && tag(0) === "RIFF" && tag(8) === "WEBP") return "image/webp";
}

export async function POST(req: Request) {
  if (!process.env.FAL_KEY) {
    console.error("FAL_KEY is not set");
    return fail("Servicio no disponible.", 503);
  }
  if (!supabaseReady()) {
    console.error("Supabase env is not set");
    return fail("Servicio no disponible.", 503);
  }

  // shortcut: trusts the platform's IP headers (Vercel overwrites them); spoofable behind a proxy that doesn't.
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const who = ipHash(ip);
  const ipOk = await allow(`ip:${who}`, 3600, IP_LIMIT);
  if (ipOk === null) return fail("Servicio no disponible.", 503);
  if (!ipOk) return fail("Demasiados intentos. Prueba más tarde.", 429);

  const user = await signedIn(req);
  if (typeof user !== "string") return user;

  if (Number(req.headers.get("content-length")) > MAX_BYTES + 64 * 1024) return fail("La foto es muy grande (máx. 4 MB).", 413);

  const form = await req.formData().catch(() => null);
  if (!form || [...form.keys()].some((k) => k !== "file" && k !== "style")) return fail("Solicitud inválida.", 400);
  const file = form.get("file");
  const style = STYLES.find((s) => s.id === form.get("style"));
  if (!style) return fail("Estilo inválido.", 400);
  if (!(file instanceof File) || file.size === 0) return fail("Foto inválida.", 400);
  if (file.size > MAX_BYTES) return fail("La foto es muy grande (máx. 4 MB).", 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type) return fail("Solo fotos JPEG, PNG o WebP.", 415);

  // Credit first, then the shared daily cap: a user with no credits must not be able to burn the cap for everyone.
  let id: string | null;
  try {
    id = await claimGeneration({ user, style: style.id, ipHash: who, mime: type, bytes: bytes.length }, CREDITS, REFILL_DAYS);
  } catch (e) {
    console.error("claim failed", e);
    return fail("Servicio no disponible.", 503);
  }
  if (!id) return fail(`Ya usaste tus ${CREDITS} generaciones. Se recupera una cada ${REFILL_DAYS} días.`, 429);

  const dayOk = await allow("daily", 86400, DAILY_CAP);
  if (!dayOk) {
    await finishGeneration(id, "error"); // refund
    return dayOk === null ? fail("Servicio no disponible.", 503) : fail("Las vistas previas están en pausa por hoy. Vuelve mañana.", 503);
  }

  let url: string | undefined;
  try {
    const image_url = await fal.storage.upload(new Blob([bytes], { type }));
    const res = await fal.subscribe(MODEL, { input: { prompt: style.prompt, image_url } });
    url = (res.data as { images?: { url: string }[] }).images?.[0]?.url;
    if (!url) throw new Error("no image");
  } catch (e) {
    url = undefined;
    console.error("generate failed", e);
  }

  await finishGeneration(id, url ? "ok" : "error", url);
  return url ? Response.json({ url }) : fail("No se pudo generar. Prueba con otra foto.", 502);
}

// Credits left for the signed-in user, and when the next one comes back.
export async function GET(req: Request) {
  if (!supabaseReady()) return fail("Servicio no disponible.", 503);
  const user = await signedIn(req);
  if (typeof user !== "string") return user;
  try {
    const { used, resetAt } = await creditsUsed(user, REFILL_DAYS);
    return Response.json({ left: Math.max(0, CREDITS - used), total: CREDITS, resetAt });
  } catch (e) {
    console.error("credits failed", e);
    return fail("Servicio no disponible.", 503);
  }
}
