# Supabase auth emails and dashboard settings

These files are the branded email bodies for the Elevation site. They live here so they are versioned,
but Supabase only uses what is pasted into the dashboard — nothing in this folder is deployed automatically.

## 1. URL Configuration (one time)

Supabase dashboard → **Authentication → URL Configuration**

- **Site URL**: the production domain, e.g. `https://your-domain.com` (no trailing slash, not localhost).
- **Redirect URLs**: add every origin the site runs on, with `/**` so the sub-paths are allowed:
  - `https://your-domain.com/**`
  - `https://www.your-domain.com/**` (if used)
  - any Netlify/Lovable preview origin you test on, e.g. `https://*.netlify.app/**`, `https://*.lovable.app/**`
  - `http://localhost:3000/**` only if you want local testing

The site asks Supabase to send people to `/reset-password` (password reset) and `/auth/confirm`
(sign-up confirmation), both built from the page's own origin. If an origin is missing from the list,
Supabase quietly redirects to the Site URL instead.

## 2. Email templates

Supabase dashboard → **Authentication → Email Templates**

| Template | Paste this file | Suggested subject |
| --- | --- | --- |
| Confirm signup | `confirm-signup.html` | Confirm your email for Elevation Bible Study |
| Reset password | `reset-password.html` | Reset your Elevation password |

Keep `{{ .ConfirmationURL }}` as the link in both — never hard-code a URL. The logo is loaded from
`{{ .SiteURL }}/images/elevation-logo.png`, so the Site URL must be the live domain.

Templates are single-language (English); Supabase has no per-user language for them.

## 3. Sign-in settings to check

**Authentication → Sign In / Providers → Email**: keep **Confirm email** on so new members must confirm
before they can sign in.

## 4. Sender address (recommended)

Supabase's built-in email sender is rate-limited (a few emails per hour) and meant for testing. For real
sign-ups connect your own SMTP provider (Resend, Postmark, SendGrid…) under **Authentication → SMTP Settings**
so emails come from your domain and aren't throttled or sent to spam.
