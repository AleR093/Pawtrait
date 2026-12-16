// Run: npx tsx scripts/check-security.mts
// Calls the route handler directly. Global fetch is blocked except for a fake Supabase, so nothing reaches fal or a real database.
import assert from "node:assert/strict";

process.env.FAL_KEY = "test:test";
process.env.GENERATE_DAILY_CAP = "2";
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://fake.supabase.test";
process.env.SUPABASE_SECRET_KEY = "sb_secret_test";

// Fake Supabase: same counter logic as rate_limit_hit, and it records history rows.
const counters = new Map<string, number>();
const logged: Record<string, unknown>[] = [];
let storeDown = false;
globalThis.fetch = async (input, init) => {
  const u = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  if (u.hostname !== "fake.supabase.test") throw new Error("network blocked");
  if (storeDown) return Response.json({ message: "down" }, { status: 500 });
  const body = JSON.parse(String(init?.body ?? "null"));
  if (u.pathname === "/rest/v1/rpc/rate_limit_hit") {
    const n = (counters.get(body.p_key) ?? 0) + 1;
    counters.set(body.p_key, n);
    return Response.json(n <= body.p_limit);
  }
  if (u.pathname === "/rest/v1/generations") { logged.push(body); return new Response(null, { status: 201 }); }
  throw new Error(`unexpected ${u.pathname}`);
};

const { POST } = await import("../app/api/generate/route");
const { parseConsent } = await import("../lib/consent");

let n = 0;
const call = (parts: Record<string, Blob | string>, ip = `10.0.0.${++n}`) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(parts)) typeof v === "string" ? f.set(k, v) : f.set(k, v, "pet");
  return POST(new Request("http://x/api/generate", { method: "POST", body: f, headers: { "x-real-ip": ip } }));
};
const img = (magic: number[], type: string, size = 64) => {
  const b = new Uint8Array(size); b.set(magic); return new Blob([b], { type });
};
const JPEG = [0xff, 0xd8, 0xff, 0xe0], PNG = [0x89, 0x50, 0x4e, 0x47];
const WEBP = [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];
const status = async (p: Promise<Response>) => (await p).status;

// validation: all rejected before any fal call
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "nope" })), 400, "bad style");
assert.equal(await status(call({ style: "royal" })), 400, "missing file");
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "royal", prompt: "x" })), 400, "extra field");
assert.equal(await status(call({ file: new Blob([], { type: "image/jpeg" }), style: "royal" })), 400, "empty file");
assert.equal(await status(call({ file: new Blob(["<script>"], { type: "image/jpeg" }), style: "royal" })), 415, "not an image despite its mime");
assert.equal(await status(call({ file: img(JPEG, "image/jpeg", 5 * 1024 * 1024), style: "royal" })), 413, "too large");
assert.equal(await status(call({ file: img([0x47, 0x49, 0x46, 0x38], "image/gif"), style: "royal" })), 415, "gif rejected");

// passes validation (502 = got as far as the blocked network call), then the daily cap kicks in
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "royal" })), 502, "jpeg ok");
assert.equal(await status(call({ file: img(PNG, "image/png"), style: "royal" })), 502, "png ok");
assert.equal(await status(call({ file: img(WEBP, "image/webp"), style: "royal" })), 503, "daily cap");

// per-IP limit counts every attempt, valid or not
const codes: number[] = [];
for (let i = 0; i < 6; i++) codes.push(await status(call({ style: "nope" }, "9.9.9.9")));
assert.deepEqual(codes, [400, 400, 400, 400, 400, 429], "ip limit");

// history: the two attempts that reached fal were logged as errors, with a hashed IP and no photo or url
assert.equal(logged.length, 2, "history rows");
assert.deepEqual(Object.keys(logged[0]).sort(), ["bytes", "ip_hash", "mime", "status", "style"], "row columns");
assert.equal(logged[0].status, "error");
assert.equal(logged[0].mime, "image/jpeg");
assert.match(String(logged[0].ip_hash), /^[0-9a-f]{64}$/, "ip is hashed");
assert.ok([...counters.keys()].every((k) => !k.includes("10.0.0.") && !k.includes("9.9.9.9")), "raw IP never reaches the store");

// counter store down: fail closed, fal is never reached (a reached fal would be 502)
storeDown = true;
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "royal" })), 503, "store down");
storeDown = false;

// missing secrets fail closed, without leaking details
const saved = process.env.SUPABASE_SECRET_KEY;
delete process.env.SUPABASE_SECRET_KEY;
assert.equal(await status(call({ file: img(JPEG, "image/jpeg"), style: "royal" })), 503, "no supabase key");
process.env.SUPABASE_SECRET_KEY = saved;
delete process.env.FAL_KEY;
const res = await call({ file: img(JPEG, "image/jpeg"), style: "royal" });
assert.equal(res.status, 503);
assert.deepEqual(await res.json(), { error: "Service unavailable." });

// consent: anything unreadable or old means "ask again"
assert.equal(parseConsent(null), null);
assert.equal(parseConsent("garbage"), null);
assert.equal(parseConsent('{"v":2,"optional":true}'), null);
assert.equal(parseConsent('{"v":1,"optional":"yes"}'), null);
assert.equal(parseConsent('{"v":1,"optional":false,"at":"x"}')?.optional, false);

console.log("security checks passed");
