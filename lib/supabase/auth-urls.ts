'use client';
import { supabaseBrowser } from './client';

/**
 * Set when Supabase fires PASSWORD_RECOVERY, so the /reset-password screen still knows it is in a
 * recovery flow even if the event fired before that screen mounted (or after a refresh).
 * Cleared once the password is changed or the user signs out.
 */
export const RECOVERY_FLAG = 'elevation-password-recovery';

export type AuthEmailResult = { ok: boolean; status?: number; code?: string; error?: string };

/**
 * Account emails (confirm sign-up, reset password) are sent by our own `send-auth-email` edge function
 * through Resend, so they come from "Elevation Bible Study" with the site's branding. The email contains a
 * link to /auth/confirm or /reset-password carrying a one-time token that those pages verify.
 * The function replies "ok" for unknown addresses too, so this can't be used to discover who has an account.
 */
export async function sendAuthEmail(input: {
  action: 'recovery' | 'signup' | 'resend';
  email: string;
  language?: string;
  name?: string;
  password?: string;
  /** The sign-up form's honeypot field: empty for people. */
  topic?: string;
  /** How long the sign-up form was open. Bots submit it almost at once. */
  elapsedMs?: number;
  /** Cloudflare Turnstile's one-time token, when Turnstile is on. */
  turnstileToken?: string;
}): Promise<AuthEmailResult> {
  const { error } = await supabaseBrowser().functions.invoke('send-auth-email', {
    body: { ...input, email: input.email.trim(), origin: window.location.origin },
  });
  if (!error) return { ok: true };
  let detail: { error?: string; code?: string } = {};
  const res = (error as { context?: Response }).context;
  try { detail = (await res?.json()) ?? {}; } catch { /* not JSON */ }
  return { ok: false, status: res?.status, code: detail.code, error: detail.error };
}

/** Sends the sign-up confirmation email again. */
export const resendConfirmation = (email: string, language?: string) => sendAuthEmail({ action: 'resend', email, language });

/**
 * Verifies a one-time token from an account email (?token_hash=…&type=…). Memoised per token so React
 * StrictMode's double effect (dev) or a re-render can't spend the one-time token twice. A failure that isn't about
 * the token itself (no connection, too many requests) is forgotten, so it can be tried again.
 */
const verifications = new Map<string, Promise<{ ok: boolean; expired: boolean }>>();
export function verifyEmailToken(tokenHash: string, type: 'signup' | 'recovery' | 'magiclink' | 'email') {
  const key = `${type}:${tokenHash}`;
  let p = verifications.get(key);
  if (!p) {
    p = supabaseBrowser().auth.verifyOtp({ token_hash: tokenHash, type }).then(({ error }) => {
      if (error) console.error(error);
      const expired = error?.code === 'otp_expired' || error?.status === 403;
      if (error && !expired) verifications.delete(key);
      return { ok: !error, expired };
    });
    verifications.set(key, p);
  }
  return p;
}

/** Reads ?token_hash=…&type=… from the current URL if it is a valid account-email link. */
export function readEmailToken(): { tokenHash: string; type: 'signup' | 'recovery' | 'magiclink' | 'email' } | null {
  const q = new URLSearchParams(window.location.search);
  const tokenHash = q.get('token_hash');
  const type = q.get('type');
  if (!tokenHash || (type !== 'signup' && type !== 'recovery' && type !== 'magiclink' && type !== 'email')) return null;
  return { tokenHash, type };
}

/** Reads an error Supabase appended to the URL hash or query string (expired / invalid links). */
export function readUrlAuthError(): { code: string; description: string } | null {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const query = new URLSearchParams(window.location.search);
  const get = (k: string) => hash.get(k) || query.get(k) || '';
  const error = get('error');
  const code = get('error_code');
  if (!error && !code) return null;
  return { code: code || error, description: get('error_description') };
}
