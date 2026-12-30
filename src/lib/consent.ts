// SPA-764: the visitor's cookie choice, from React. The source of truth is
// window.sparkConsent (components/Consent.astro, in every layout's <head>):
// saving through it tells PostHog, the Meta Pixel and the chat, and a reject
// deletes what they stored.
export type CookieConsent = "accepted" | "rejected";

type SparkConsent = {
  get: () => string | null;
  set: (value: CookieConsent) => void;
};

const KEY = "cookie_consent";

const sparkConsent = () => (globalThis as typeof globalThis & { sparkConsent?: SparkConsent }).sparkConsent;

export function getCookieConsent(): string | null {
  const shared = sparkConsent();
  if (shared) return shared.get();
  try {
    return globalThis.localStorage?.getItem(KEY) ?? null;
  } catch {
    return null;
  }
}

export function setCookieConsent(value: CookieConsent): void {
  const shared = sparkConsent();
  if (shared) {
    shared.set(value);
    return;
  }
  try {
    globalThis.localStorage?.setItem(KEY, value);
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
}
