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
