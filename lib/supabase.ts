import { createHmac } from "node:crypto";

// Server only. The secret key bypasses RLS: never prefix it with NEXT_PUBLIC_ and never import this file from client code.
// Plain fetch against PostgREST: supabase-js needs Node 22 (realtime WebSocket) and we only make a few calls.
const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = () => process.env.SUPABASE_SECRET_KEY;
const publishable = () => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
// origin only: the dashboard sometimes hands out the URL with /rest/v1/ already on it
const origin = () => new URL(url()!).origin;

export const supabaseReady = () => Boolean(url() && secret() && publishable());

async function post(path: string, body: unknown, prefer?: string, method = "POST") {
  const res = await fetch(`${origin()}/rest/v1/${path}`, {
    method,
    // sb_secret_ keys are not JWTs: they go in `apikey` only, never as a Bearer token.
    headers: { apikey: secret()!, "content-type": "application/json", ...(prefer && { prefer }) },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`supabase ${path} ${res.status}`);
  return res;
}

// shortcut: keyed with the Supabase secret, so rotating that key changes every hash and resets the IP counters. Fine for abuse control.
export const ipHash = (ip: string) => createHmac("sha256", secret()!).update(ip).digest("hex");

// One atomic hit on a counter (see rate_limit_hit in supabase/migrations). True while still under the limit. Throws if Supabase fails.
export async function hit(key: string, windowSeconds: number, limit: number): Promise<boolean> {
  const res = await post("rpc/rate_limit_hit", { p_key: key, p_window_seconds: windowSeconds, p_limit: limit });
  return (await res.json()) === true;
}

// Who owns this access token? Asks Supabase Auth, so expiry and revocation are always honored. Null = not a valid session; throws if Supabase is down.
export async function userId(token: string): Promise<string | null> {
  const res = await fetch(`${origin()}/auth/v1/user`, {
    headers: { apikey: publishable()!, authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401 || res.status === 403) return null;
  if (!res.ok) throw new Error(`supabase auth ${res.status}`);
  return (await res.json()).id ?? null;
}

// Credits in use for this user and when the oldest one comes back (see credits_status in supabase/migrations).
export async function creditsUsed(user: string, days: number): Promise<{ used: number; resetAt: string | null }> {
  const r = await (await post("rpc/credits_status", { p_user: user, p_days: days })).json();
  return { used: r.used, resetAt: r.reset_at };
}

export type Claim = { user: string; style: string; ipHash: string; mime: string; bytes: number };

// Takes one credit and opens the history row. Returns its id, or null when the user has none left. Throws if Supabase fails.
export async function claimGeneration(c: Claim, max: number, days: number): Promise<string | null> {
  const res = await post("rpc/claim_generation", {
    p_user: c.user, p_style: c.style, p_ip_hash: c.ipHash, p_mime: c.mime, p_bytes: c.bytes, p_max: max, p_days: days,
  });
  return (await res.json()) ?? null;
}

// Closes the row opened by claimGeneration; "error" gives the credit back. Never throws: the visitor already has their answer.
export async function finishGeneration(id: string, status: "ok" | "error", resultUrl?: string) {
  try {
    await post(`generations?id=eq.${id}`, { status, result_url: resultUrl ?? null }, "return=minimal", "PATCH");
  } catch (e) {
    console.error("generation update failed", e);
  }
}
