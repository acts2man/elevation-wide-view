# Account emails and Supabase dashboard settings

## How the emails are sent now

The **confirm sign-up** and **reset password** emails are sent by the site itself, not by Supabase:
the `send-auth-email` edge function (`supabase/functions/send-auth-email`) asks Supabase to generate the
secure link, then emails it through Resend from **Elevation Bible Study <noreply@mailappsender.com>**
(reply-to rocktorock8@gmail.com) in the site's branding, in English, Spanish or German.
The link lands on `/auth/confirm` or `/reset-password` with a one-time token that the page verifies.

Requirements: the `RESEND_API_KEY` secret on the Supabase project (the contact form uses the same one), and
the site's origin listed under **Authentication → URL Configuration → Redirect URLs** (section 1 below) —
the function only ever links to an origin Supabase has approved.

Because of this, the dashboard email templates and SMTP settings below are **optional**. They only matter
for emails the site doesn't send itself (none today), or if you ever switch back to Supabase-sent emails.
`confirm-signup.html` and `reset-password.html` are kept in the same branding for that case.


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

## 2. Sender name and address (this is what removes "Supabase Auth")

The name people see in their inbox ("Supabase Auth") comes from Supabase's built-in email sender. Replace it
with Resend, using the same verified domain the contact form uses:

Supabase dashboard → **Authentication → Emails → SMTP Settings** (older dashboards: Authentication → SMTP Settings) → turn on **Enable custom SMTP** and enter:

| Field | Value |
| --- | --- |
| Sender email | `noreply@mailappsender.com` |
| Sender name | `Elevation Bible Study` |
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | your Resend API key (the same one used for the contact form) |

Save. This also lifts Supabase's built-in rate limit on auth emails.

## 3. Email templates

Supabase dashboard → **Authentication → Emails → Templates** (older dashboards: Authentication → Email Templates)

| Template | Paste this file | Subject |
| --- | --- | --- |
| Confirm signup | `confirm-signup.html` | Confirm your email — Elevation Bible Study |
| Reset password | `reset-password.html` | Reset your password — Elevation Bible Study |

Both match the contact-form emails (same header, gold accents, "not monitored — hit reply" footer). Keep
`{{ .ConfirmationURL }}` as the link — never hard-code a URL. Templates are English only; Supabase has no
per-user language for them.

## 4. Sign-in settings to check

**Authentication → Sign In / Providers → Email**: keep **Confirm email** on so new members must confirm
before they can sign in.

## Keeping bots out of sign-up

`send-auth-email` turns away sign-ups that fill the hidden field, arrive within three seconds of the page opening,
or use a random-looking name or a Gmail address full of dots (`signup-guard.ts`). Cloudflare Turnstile can be added on
top: set the `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` secrets on the Supabase project. The sign-up page and the
function both switch on once the two are set, with nothing to deploy, and off again if either is removed.
