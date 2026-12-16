import { createHmac } from "node:crypto";

// Server only. The secret key bypasses RLS: never prefix it with NEXT_PUBLIC_ and never import this file from client code.
// Plain fetch against PostgREST: supabase-js needs Node 22 (realtime WebSocket) and we only make two calls.
const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = () => process.env.SUPABASE_SECRET_KEY;

export const supabaseReady = () => Boolean(url() && secret());

async function post(path: string, body: unknown, prefer?: string) {
  // origin only: the dashboard sometimes hands out the URL with /rest/v1/ already on it
  const res = await fetch(`${new URL(url()!).origin}/rest/v1/${path}`, {
    method: "POST",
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

export type GenerationRow = {
  style: string;
  status: "ok" | "error";
  ip_hash: string;
  mime: string;
  bytes: number;
  result_url?: string;
};

// Never throws: losing a history row must not fail a generation the visitor already got.
export async function logGeneration(row: GenerationRow) {
  try {
    await post("generations", row, "return=minimal");
  } catch (e) {
    console.error("generation log failed", e);
  }
}
