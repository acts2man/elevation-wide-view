'use client';
import { supabaseBrowser } from './client';

/**
 * Where Supabase sends people after they click a link in an auth email.
 * Always built from the current origin (never hard-coded) so it works unchanged on production,
 * the custom domain, Netlify/Lovable previews and local dev. Every origin used here must be listed
 * under Authentication → URL Configuration → Redirect URLs in the Supabase dashboard
 * (e.g. https://your-domain.com/**), otherwise Supabase silently falls back to the Site URL.
 */
export const resetPasswordRedirect = () => `${window.location.origin}/reset-password`;
export const confirmEmailRedirect = () => `${window.location.origin}/auth/confirm`;

/**
 * Set when Supabase fires PASSWORD_RECOVERY, so the /reset-password screen still knows it is in a
 * recovery flow even if the event fired before that screen mounted (or after a refresh).
 * Cleared once the password is changed or the user signs out.
 */
export const RECOVERY_FLAG = 'elevation-password-recovery';

/** Asks Supabase to send the sign-up confirmation email again. */
export async function resendConfirmation(email: string) {
  return supabaseBrowser().auth.resend({
    type: 'signup',
    email: email.trim(),
    options: { emailRedirectTo: confirmEmailRedirect() },
  });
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
