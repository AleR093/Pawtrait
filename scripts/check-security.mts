// Run: npx tsx scripts/check-security.mts
// Calls the route handler directly. Global fetch is blocked except for a fake Supabase, so nothing reaches fal or a real database.
import assert from "node:assert/strict";

process.env.FAL_KEY = "test:test";
process.env.GENERATE_DAILY_CAP = "5";
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://fake.supabase.test";
process.env.SUPABASE_SECRET_KEY = "sb_secret_test";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";

// Fake Supabase: same counter logic as rate_limit_hit and claim_generation (minus the 3-day clock), history rows, and Auth.
// Tokens look like "tok-<user>"; anything else is rejected like Supabase would.
const MAX = 3;
const counters = new Map<string, number>();
const rows: { id: string; user: string; status: string; result_url?: string }[] = [];
let storeDown = false;
globalThis.fetch = async (input, init) => {
  const u = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  if (u.hostname !== "fake.supabase.test") throw new Error("network blocked");
  if (storeDown) return Response.json({ message: "down" }, { status: 500 });
  const h = new Headers(init?.headers);
  if (u.pathname === "/auth/v1/user") {
    assert.equal(h.get("apikey"), "sb_publishable_test", "auth check uses the publishable key");
    const m = h.get("authorization")?.match(/^Bearer tok-(\w+)$/);
    return m ? Response.json({ id: m[1] }) : Response.json({ msg: "bad jwt" }, { status: 401 });
  }
  assert.equal(h.get("apikey"), "sb_secret_test", "database calls use the secret key");
  const body = JSON.parse(String(init?.body ?? "null"));
  if (u.pathname === "/rest/v1/rpc/rate_limit_hit") {
    const n = (counters.get(body.p_key) ?? 0) + 1;
    counters.set(body.p_key, n);
    return Response.json(n <= body.p_limit);
  }
  const live = (user: string) => rows.filter((r) => r.user === user && r.status !== "error");
  if (u.pathname === "/rest/v1/rpc/claim_generation") {
    if (live(body.p_user).length >= body.p_max) return Response.json(null);
    const row = { id: crypto.randomUUID(), user: body.p_user, status: "pending", ip_hash: body.p_ip_hash, mime: body.p_mime, bytes: body.p_bytes };
    rows.push(row);
    return Response.json(row.id);
  }
  if (u.pathname === "/rest/v1/rpc/credits_status") return Response.json({ used: live(body.p_user).length, reset_at: "2030-01-01T00:00:00Z" });
  if (u.pathname === "/rest/v1/generations" && init?.method === "PATCH") {
    const row = rows.find((r) => `eq.${r.id}` === u.searchParams.get("id"))!;
    row.status = body.status; row.result_url = body.result_url;
    return new Response(null, { status: 204 });
  }
  throw new Error(`unexpected ${u.pathname}`);
};

const { GET, POST } = await import("../app/api/generate/route");
const { parseConsent } = await import("../lib/consent");

let n = 0;
const call = (parts: Record<string, Blob | string>, ip = `10.0.0.${++n}`, auth: string | null = "Bearer tok-ana") => {
  const f = new FormData();
  for (const [k, v] of Object.entries(parts)) typeof v === "string" ? f.set(k, v) : f.set(k, v, "pet");
  return POST(new Request("http://x/api/generate", { method: "POST", body: f, headers: { "x-real-ip": ip, ...(auth && { authorization: auth }) } }));
};
const credits = (auth: string | null) => GET(new Request("http://x/api/generate", { headers: auth ? { authorization: auth } : {} }));
const img = (magic: number[], type: string, size = 64) => {
  const b = new Uint8Array(size); b.set(magic); return new Blob([b], { type });
};
const JPEG = [0xff, 0xd8, 0xff, 0xe0], PNG = [0x89, 0x50, 0x4e, 0x47];
const WEBP = [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];
const status = async (p: Promise<Response>) => (await p).status;

// auth: no token or a bad one never reaches validation, credits or fal
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "royal" }, undefined, null)), 401, "no token");
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "royal" }, undefined, "Bearer nope")), 401, "bad token");
assert.equal(await status(credits(null)), 401, "credits need a token");
assert.equal(rows.length, 0, "no credit taken without a session");

// validation: all rejected before any credit is taken or fal is called
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "nope" })), 400, "bad style");
assert.equal(await status(call({ style: "royal" })), 400, "missing file");
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "royal", prompt: "x" })), 400, "extra field");
assert.equal(await status(call({ file: new Blob([], { type: "image/jpeg" }), style: "royal" })), 400, "empty file");
assert.equal(await status(call({ file: new Blob(["<script>"], { type: "image/jpeg" }), style: "royal" })), 415, "not an image despite its mime");
assert.equal(await status(call({ file: img(JPEG, "image/jpeg", 5 * 1024 * 1024), style: "royal" })), 413, "too large");
assert.equal(await status(call({ file: img([0x47, 0x49, 0x46, 0x38], "image/gif"), style: "royal" })), 415, "gif rejected");
assert.equal(rows.length, 0, "invalid requests cost no credit");

// passes validation (502 = got as far as the blocked network call). The failed fal calls give their credits back.
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "royal" })), 502, "jpeg ok");
assert.equal(await status(call({ file: img(PNG, "image/png"), style: "royal" })), 502, "png ok");
assert.deepEqual(rows.map((r) => r.status), ["error", "error"], "failed generations are refunded");
assert.deepEqual(await (await credits("Bearer tok-ana")).json(), { left: 3, total: 3, resetAt: "2030-01-01T00:00:00Z" }, "nothing spent");

// credits: 3 per user, a 4th is refused without touching fal, other users are unaffected
for (let i = 0; i < 3; i++) rows.push({ id: `done-${i}`, user: "ana", status: "ok" });
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "royal" })), 429, "out of credits");
assert.equal(rows.length, 5, "refused request opens no row");
assert.equal((await (await credits("Bearer tok-ana")).json()).left, 0, "ana has none left");
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "royal" }, undefined, "Bearer tok-ben")), 502, "ben still has his");
assert.equal((await (await credits("Bearer tok-ben")).json()).left, 3, "ben's failed try was refunded");

// daily cap (5, counting the 3 fal calls above) is shared by everybody and refunds the credit it refused
assert.equal(await status(call({ file: img(WEBP, "image/webp"), style: "royal" }, undefined, "Bearer tok-cy")), 502, "cap 4 of 5");
assert.equal(await status(call({ file: img(WEBP, "image/webp"), style: "royal" }, undefined, "Bearer tok-di")), 502, "cap 5 of 5");
assert.equal(await status(call({ file: img(WEBP, "image/webp"), style: "royal" }, undefined, "Bearer tok-ed")), 503, "daily cap");
assert.equal((await (await credits("Bearer tok-ed")).json()).left, 3, "daily cap refusal costs no credit");

// per-IP limit counts every attempt, valid or not
const codes: number[] = [];
for (let i = 0; i < 6; i++) codes.push(await status(call({ style: "nope" }, "9.9.9.9")));
assert.deepEqual(codes, [400, 400, 400, 400, 400, 429], "ip limit");

// history: rows carry the user, a hashed IP and no photo or url
const first = rows.find((r) => r.status === "error") as Record<string, unknown>;
assert.deepEqual(Object.keys(first).sort(), ["bytes", "id", "ip_hash", "mime", "result_url", "status", "user"], "row columns");
assert.match(String(first.ip_hash), /^[0-9a-f]{64}$/, "ip is hashed");
assert.ok([...counters.keys()].every((k) => !k.includes("10.0.0.") && !k.includes("9.9.9.9")), "raw IP never reaches the store");

// counter store down: fail closed, fal is never reached (a reached fal would be 502)
storeDown = true;
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "royal" })), 503, "store down");
assert.equal(await status(credits("Bearer tok-ana")), 503, "credits with store down");
storeDown = false;

// missing secrets fail closed, without leaking details
const saved = process.env.SUPABASE_SECRET_KEY;
delete process.env.SUPABASE_SECRET_KEY;
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "royal" })), 503, "no supabase key");
process.env.SUPABASE_SECRET_KEY = saved;
delete process.env.FAL_KEY;
const res = await call({ file: img(JPEG, "image/jpeg"), style: "royal" });
assert.equal(res.status, 503);
assert.deepEqual(await res.json(), { error: "Servicio no disponible." });

// consent: anything unreadable or old means "ask again"
assert.equal(parseConsent(null), null);
assert.equal(parseConsent("garbage"), null);
assert.equal(parseConsent('{"v":2,"optional":true}'), null);
assert.equal(parseConsent('{"v":1,"optional":"yes"}'), null);
assert.equal(parseConsent('{"v":1,"optional":false,"at":"x"}')?.optional, false);

console.log("security checks passed");
