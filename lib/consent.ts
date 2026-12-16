import { useMemo, useSyncExternalStore } from "react";

const KEY = "consent";
const listeners = new Set<() => void>();

export type Consent = { v: 1; optional: boolean; at: string };

// Anything unreadable or from an older version counts as "no decision", so the banner asks again.
export function parseConsent(raw: string | null | undefined): Consent | null {
  try {
    const c = JSON.parse(raw ?? "null");
    return c?.v === 1 && typeof c.optional === "boolean" ? c : null;
  } catch {
    return null;
  }
}

const read = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};
const emit = () => listeners.forEach((l) => l());

export function saveConsent(optional: boolean) {
  const was = parseConsent(read())?.optional;
  try { localStorage.setItem(KEY, JSON.stringify({ v: 1, optional, at: new Date().toISOString() })); } catch {}
  emit();
  if (was && !optional) location.reload(); // drop scripts already loaded
}

export function resetConsent() {
  try { localStorage.removeItem(KEY); } catch {}
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
}

const PENDING = "pending"; // server render and first hydration pass: show nothing yet
export function useConsent() {
  const raw = useSyncExternalStore(subscribe, read, () => PENDING);
  return useMemo(() => ({ ready: raw !== PENDING, consent: raw === PENDING ? null : parseConsent(raw) }), [raw]);
}
