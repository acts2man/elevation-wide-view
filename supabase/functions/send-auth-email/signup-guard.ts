// Decides whether a sign-up looks like a bot. No Deno or npm imports, so tests/signup-guard.test.mjs can run it in Node.
//
// Written after a December 2026 bot that used a real browser: it submitted the form within a second of the page
// loading, with a random name ("clgFEefXhmIOPbiPg") and a Gmail address full of dots (Gmail ignores dots, so one
// inbox gives bots endless "different" addresses).
//
// Deliberately not checked: country, VPN or Tor. Some members may have good reason to hide where they are.

/** Nobody types a name, an email and a password faster than this. */
const MIN_FILL_MS = 3000;
const MAX_GMAIL_DOTS = 4;

export type GuardResult = "ok" | "too_fast" | "suspicious";

/** One long word whose capitals jump around, like "clgFEefXhmIOPbiPg". "McDonald" or "MacDonaldMcLeod" are fine. */
export function isRandomName(name: string): boolean {
  if (/\s/.test(name) || name.length < 10) return false;
  return (name.match(/\p{Ll}\p{Lu}/gu) ?? []).length >= 4;
}

export function isDottedGmail(email: string): boolean {
  const [local, domain] = email.toLowerCase().split("@");
  if (domain !== "gmail.com" && domain !== "googlemail.com") return false;
  return local.split("+")[0].split(".").length - 1 > MAX_GMAIL_DOTS;
}

export function checkSignup(input: { name: string; email: string; elapsedMs?: unknown }): GuardResult {
  if (isRandomName(input.name) || isDottedGmail(input.email)) return "suspicious";
  // Missing on pages opened before this check existed, so only a number counts.
  if (typeof input.elapsedMs === "number" && input.elapsedMs < MIN_FILL_MS) return "too_fast";
  return "ok";
}

/**
 * Asks Cloudflare whether a Turnstile token is genuine. If Cloudflare can't be reached the sign-up goes through:
 * the checks above still apply, and an outage there shouldn't lock people out here.
 */
export async function verifyTurnstile(secret: string, token: unknown, ip: string | undefined, fetcher: typeof fetch = fetch): Promise<boolean> {
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  try {
    const res = await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, response: token, ...(ip ? { remoteip: ip } : {}) }),
      signal: AbortSignal.timeout(5000),
    });
    if (res.status >= 500) return true;
    const result = await res.json();
    if (!result.success) console.warn("Turnstile rejected a sign-up", JSON.stringify(result["error-codes"] ?? []));
    return result.success === true;
  } catch (err) {
    console.error("Turnstile could not be reached", err);
    return true;
  }
}
