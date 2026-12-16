import { fal } from "@fal-ai/client";
import { STYLES } from "@/lib/styles";
import { hit, ipHash, logGeneration, supabaseReady } from "@/lib/supabase";

export const maxDuration = 60;

const MODEL = process.env.FAL_MODEL || "fal-ai/flux-pro/kontext";
const MAX_BYTES = 4 * 1024 * 1024; // Vercel function body limit is 4.5 MB
const IP_LIMIT = 5; // requests per IP per hour (valid or not, so junk can't be hammered either)
const DAILY_CAP = Number(process.env.GENERATE_DAILY_CAP) || 200; // fal calls per day, caps the worst-case bill

const fail = (error: string, status: number) => Response.json({ error }, { status });

// shortcut: fixed windows, so a burst can reach 2x the limit across a window edge; move to a sliding window if that ever matters.
// Fails closed: null means the counter store is down, and we refuse rather than let fal spend run unmetered.
const allow = (key: string, seconds: number, limit: number) =>
  hit(key, seconds, limit).catch((e) => {
    console.error("rate limit store failed", e);
    return null;
  });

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
    return fail("Service unavailable.", 503);
  }
  if (!supabaseReady()) {
    console.error("Supabase env is not set");
    return fail("Service unavailable.", 503);
  }

  // shortcut: trusts the platform's IP headers (Vercel overwrites them); spoofable behind a proxy that doesn't.
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const who = ipHash(ip);
  const ipOk = await allow(`ip:${who}`, 3600, IP_LIMIT);
  if (ipOk === null) return fail("Service unavailable.", 503);
  if (!ipOk) return fail("Too many previews. Try again later.", 429);

  if (Number(req.headers.get("content-length")) > MAX_BYTES + 64 * 1024) return fail("Photo too large (max 4 MB).", 413);

  const form = await req.formData().catch(() => null);
  if (!form || [...form.keys()].some((k) => k !== "file" && k !== "style")) return fail("Invalid request.", 400);
  const file = form.get("file");
  const style = STYLES.find((s) => s.id === form.get("style"));
  if (!style) return fail("Invalid style.", 400);
  if (!(file instanceof File) || file.size === 0) return fail("Invalid photo.", 400);
  if (file.size > MAX_BYTES) return fail("Photo too large (max 4 MB).", 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type) return fail("Only JPEG, PNG or WebP photos.", 415);

  const dayOk = await allow("daily", 86400, DAILY_CAP);
  if (dayOk === null) return fail("Service unavailable.", 503);
  if (!dayOk) return fail("Previews are paused for today. Try again tomorrow.", 503);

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

  await logGeneration({ style: style.id, status: url ? "ok" : "error", ip_hash: who, mime: type, bytes: bytes.length, result_url: url });
  return url ? Response.json({ url }) : fail("Generation failed. Try another photo.", 502);
}
