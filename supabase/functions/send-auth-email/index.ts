// Sends the account emails (confirm sign-up, reset password) ourselves through Resend, so they come from
// "Elevation Bible Study" with the site's branding instead of Supabase's default sender and template.
//
// Supabase only generates the secure link (auth admin generate_link — nothing is emailed by Supabase);
// this function wraps it in a branded email. The link points at the site with ?token_hash=…&type=…,
// and the site's /auth/confirm and /reset-password pages verify it in the browser.
// Secret required: RESEND_API_KEY. SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
// Optional: TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY. Once both are set, sign-up needs a Cloudflare Turnstile check.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { checkSignup, verifyTurnstile } from "./signup-guard.ts";

const FROM_ADDRESS = "Elevation Bible Study <noreply@mailappsender.com>";
const REPLY_TO = "rocktorock8@gmail.com";
const SITE = "https://elevationbiblestudy.com";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const C = { page: "#f6f7f5", ink: "#14252e", primary: "#203f4b", primaryDark: "#14252e", accent: "#d9c39b", muted: "#98a39a", soft: "#f6f7f5", body: "#4a5b62" };
const FONT = "'DM Sans',Helvetica,Arial,sans-serif";
const HEAD_FONT = "'Manrope',Helvetica,Arial,sans-serif";

type Lang = "en" | "es" | "de";
type Kind = "recovery" | "signup" | "exists";
const TAGLINE: Record<Lang, string> = { en: "The Thousand-Foot View", es: "La perspectiva desde lo alto", de: "Der Blick aus der Höhe" };

const COPY: Record<Kind, Record<Lang, { subject: string; badge: string; heading: (n: string) => string; body: string; button: string; note: string; fallback: string; preheader: string; second?: { text: string; button: string } }>> = {
  recovery: {
    en: { subject: "Reset your password — Elevation Bible Study", badge: "Reset password", heading: () => "Choose a new password.", preheader: "Choose a new password for your Elevation account.",
      body: "We received a request to reset the password for your Elevation Bible Study account. Click below to choose a new one.", button: "Reset my password",
      note: "This link works once and expires after a short time. If you didn’t ask to reset your password, you can safely ignore this email — your password won’t change.", fallback: "If the button doesn’t work, paste this link into your browser:" },
    es: { subject: "Restablece tu contraseña — Elevation Bible Study", badge: "Restablecer contraseña", heading: () => "Elige una nueva contraseña.", preheader: "Elige una nueva contraseña para tu cuenta de Elevation.",
      body: "Recibimos una solicitud para restablecer la contraseña de tu cuenta de Elevation Bible Study. Haz clic abajo para elegir una nueva.", button: "Restablecer mi contraseña",
      note: "Este enlace funciona una sola vez y caduca en poco tiempo. Si no pediste restablecer tu contraseña, puedes ignorar este correo; tu contraseña no cambiará.", fallback: "Si el botón no funciona, pega este enlace en tu navegador:" },
    de: { subject: "Passwort zurücksetzen — Elevation Bible Study", badge: "Passwort zurücksetzen", heading: () => "Wähle ein neues Passwort.", preheader: "Wähle ein neues Passwort für dein Elevation-Konto.",
      body: "Wir haben eine Anfrage erhalten, das Passwort für dein Elevation-Bible-Study-Konto zurückzusetzen. Klicke unten, um ein neues zu wählen.", button: "Mein Passwort zurücksetzen",
      note: "Dieser Link funktioniert nur einmal und läuft nach kurzer Zeit ab. Wenn du das Zurücksetzen nicht angefordert hast, kannst du diese E-Mail ignorieren – dein Passwort bleibt unverändert.", fallback: "Wenn die Schaltfläche nicht funktioniert, füge diesen Link in deinen Browser ein:" },
  },
  signup: {
    en: { subject: "Confirm your email — Elevation Bible Study", badge: "Welcome to Elevation", heading: (n) => `Confirm your email, ${n}.`, preheader: "Confirm your email to finish creating your Elevation account.",
      body: "Thanks for joining Elevation Bible Study. Confirm your email address to finish creating your account and open your member dashboard.", button: "Confirm my email",
      note: "This link works once and expires after a short time. If you didn’t create an Elevation account, you can safely ignore this email.", fallback: "If the button doesn’t work, paste this link into your browser:" },
    es: { subject: "Confirma tu correo — Elevation Bible Study", badge: "Bienvenido a Elevation", heading: (n) => `Confirma tu correo, ${n}.`, preheader: "Confirma tu correo para terminar de crear tu cuenta de Elevation.",
      body: "Gracias por unirte a Elevation Bible Study. Confirma tu correo electrónico para terminar de crear tu cuenta y abrir tu panel de miembro.", button: "Confirmar mi correo",
      note: "Este enlace funciona una sola vez y caduca en poco tiempo. Si no creaste una cuenta de Elevation, puedes ignorar este correo.", fallback: "Si el botón no funciona, pega este enlace en tu navegador:" },
    de: { subject: "Bestätige deine E-Mail — Elevation Bible Study", badge: "Willkommen bei Elevation", heading: (n) => `Bestätige deine E-Mail, ${n}.`, preheader: "Bestätige deine E-Mail, um dein Elevation-Konto fertig zu erstellen.",
      body: "Danke, dass du dich Elevation Bible Study anschließt. Bestätige deine E-Mail-Adresse, um dein Konto fertigzustellen und deinen Mitgliederbereich zu öffnen.", button: "Meine E-Mail bestätigen",
      note: "Dieser Link funktioniert nur einmal und läuft nach kurzer Zeit ab. Wenn du kein Elevation-Konto erstellt hast, kannst du diese E-Mail ignorieren.", fallback: "Wenn die Schaltfläche nicht funktioniert, füge diesen Link in deinen Browser ein:" },
  },
  // Someone signed up with an address that already has a confirmed account.
  exists: {
    en: { subject: "You already have an account — Elevation Bible Study", badge: "Welcome back", heading: () => "You already have an account.", preheader: "Sign in, or choose a new password if you’ve forgotten it.",
      body: "Someone, probably you, just tried to create an Elevation Bible Study account with this email address. You already have one, so there’s nothing to set up: just sign in with your existing password.", button: "Sign in",
      second: { text: "Forgotten your password?", button: "Choose a new one" },
      note: "Your account and password haven’t changed. If this wasn’t you, you can safely ignore this email.", fallback: "If the button doesn’t work, paste this link into your browser:" },
    es: { subject: "Ya tienes una cuenta — Elevation Bible Study", badge: "Hola de nuevo", heading: () => "Ya tienes una cuenta.", preheader: "Inicia sesión o elige una nueva contraseña si la olvidaste.",
      body: "Alguien, probablemente tú, acaba de intentar crear una cuenta de Elevation Bible Study con este correo. Ya tienes una, así que no hay nada que configurar: inicia sesión con tu contraseña actual.", button: "Iniciar sesión",
      second: { text: "¿Olvidaste tu contraseña?", button: "Elige una nueva" },
      note: "Tu cuenta y tu contraseña no han cambiado. Si no fuiste tú, puedes ignorar este correo.", fallback: "Si el botón no funciona, pega este enlace en tu navegador:" },
    de: { subject: "Du hast bereits ein Konto — Elevation Bible Study", badge: "Willkommen zurück", heading: () => "Du hast bereits ein Konto.", preheader: "Melde dich an oder wähle ein neues Passwort, falls du es vergessen hast.",
      body: "Jemand, wahrscheinlich du, hat gerade versucht, mit dieser E-Mail-Adresse ein Elevation-Bible-Study-Konto zu erstellen. Du hast bereits eines und musst nichts einrichten: Melde dich einfach mit deinem bisherigen Passwort an.", button: "Anmelden",
      second: { text: "Passwort vergessen?", button: "Neues Passwort wählen" },
      note: "Dein Konto und dein Passwort sind unverändert. Wenn du das nicht warst, kannst du diese E-Mail ignorieren.", fallback: "Wenn die Schaltfläche nicht funktioniert, füge diesen Link in deinen Browser ein:" },
  },
};
const FOOTER: Record<Lang, string> = {
  en: "Questions? Just reply to this email or write to",
  es: "¿Preguntas? Responde a este correo o escribe a",
  de: "Fragen? Antworte einfach auf diese E-Mail oder schreibe an",
};

function buildEmail(kind: Kind, lang: Lang, name: string, link: string, secondLink = "") {
  const t = COPY[kind][lang];
  const first = name.trim().split(/\s+/)[0] || "";
  const heading = t.heading(first || (lang === "en" ? "friend" : lang === "es" ? "amigo" : "Freund"));
  const second = t.second && secondLink
    ? `<p style="margin:0 0 28px;font-size:15px;line-height:1.7;color:${C.body};">${esc(t.second.text)} <a href="${esc(secondLink)}" style="color:${C.primary};font-weight:600;">${esc(t.second.button)}</a></p>`
    : "";
  const html = `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page};">${esc(t.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page};padding:32px 12px;"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(20,37,46,0.08);">
<tr><td style="background:${C.primary};background-image:linear-gradient(135deg,${C.primary},${C.primaryDark});padding:30px 36px;border-bottom:3px solid ${C.accent};">
<div style="font-family:${HEAD_FONT};font-size:22px;font-weight:700;letter-spacing:-.01em;color:${C.accent};">Elevation Bible Study</div>
<div style="font-family:${FONT};font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#c9d3d8;margin-top:6px;">${TAGLINE[lang]}</div>
</td></tr>
<tr><td style="padding:36px 36px 8px;font-family:${FONT};color:${C.ink};">
<span style="display:inline-block;background:${C.accent};color:${C.primary};font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding:6px 12px;border-radius:999px;">${esc(t.badge)}</span>
<h1 style="margin:18px 0 18px;font-family:${HEAD_FONT};font-size:28px;line-height:1.2;font-weight:700;letter-spacing:-.02em;color:${C.ink};">${esc(heading)}</h1>
<p style="margin:0 0 28px;font-size:15px;line-height:1.7;color:${C.body};">${esc(t.body)}</p>
<div style="margin:0 0 28px;"><a href="${esc(link)}" style="display:inline-block;background:${C.primary};color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:14px 26px;border-radius:6px;">${esc(t.button)}</a></div>
${second}<div style="background:${C.soft};border-left:4px solid ${C.accent};padding:14px 18px;border-radius:0 6px 6px 0;font-size:13px;line-height:1.65;color:${C.body};margin:0 0 20px;">${esc(t.note)}</div>
<p style="margin:0 0 36px;font-size:12px;line-height:1.6;color:${C.muted};">${esc(t.fallback)}<br><a href="${esc(link)}" style="color:#2c4634;word-break:break-all;">${esc(link)}</a></p>
</td></tr>
<tr><td style="background:${C.primary};padding:26px 36px;font-family:${FONT};font-size:12px;line-height:1.7;color:#c9d3d8;">
${esc(FOOTER[lang])} <a href="mailto:${REPLY_TO}" style="color:${C.accent};">${REPLY_TO}</a>.<br><span style="color:#98acb0;">Elevation Bible Study</span>
</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${heading}\n\n${t.body}\n\n${link}\n\n${t.second && secondLink ? `${t.second.text} ${t.second.button}: ${secondLink}\n\n` : ""}${t.note}\n\n---\n${FOOTER[lang]} ${REPLY_TO}.`;
  return { subject: t.subject, html, text };
}

async function sendResend(apiKey: string, to: string, mail: { subject: string; html: string; text: string }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM_ADDRESS, to: [to], reply_to: REPLY_TO, subject: mail.subject, html: mail.html, text: mail.text }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const turnstileSiteKey = Deno.env.get("TURNSTILE_SITE_KEY")?.trim();
  const turnstileSecret = Deno.env.get("TURNSTILE_SECRET_KEY")?.trim();
  const turnstileOn = Boolean(turnstileSiteKey && turnstileSecret);
  // The sign-up page asks which (public) Turnstile key to use, if any.
  if (req.method === "GET") return json({ turnstileSiteKey: turnstileOn ? turnstileSiteKey : "" });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return json({ error: "Invalid request." }, 400);
    // Honeypot on the sign-up form: people never see this field. Pretend success so bots learn nothing.
    if (typeof body.topic === "string" && body.topic.trim()) return json({ ok: true });
    const action = body.action;
    if (action !== "recovery" && action !== "signup" && action !== "resend") return json({ error: "Invalid request." }, 400);
    const email = String(body.email ?? "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ error: "Please enter a valid email address." }, 400);
    const lang: Lang = body.language === "es" || body.language === "de" ? body.language : "en";
    const name = String(body.name ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 120);
    const password = typeof body.password === "string" ? body.password : "";
    let origin: URL;
    try { origin = new URL(String(body.origin ?? "")); } catch { return json({ error: "Invalid request." }, 400); }
    if (origin.protocol !== "https:" && origin.protocol !== "http:") return json({ error: "Invalid request." }, 400);
    if (action === "signup" && (password.length < 8 || password.length > 72 || !name)) return json({ error: "Please enter your name and a password of at least 8 characters.", code: "weak_password" }, 400);

    if (action === "signup") {
      const verdict = checkSignup({ name, email, elapsedMs: body.elapsedMs });
      if (verdict !== "ok") {
        console.warn("Sign-up turned away:", verdict);
        return json({ error: "We couldn’t create this account.", code: verdict }, 400);
      }
      const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim();
      if (turnstileOn && !(await verifyTurnstile(turnstileSecret!, body.turnstileToken, ip))) {
        return json({ error: "Please complete the security check.", code: "captcha" }, 400);
      }
    }

    const apiKey = Deno.env.get("RESEND_API_KEY");
    const supaUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!apiKey || !supaUrl || !serviceKey) throw new Error("Server is missing configuration (RESEND_API_KEY).");
    const dbHeaders = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" };

    // Throttle: at most 3 account emails per address per 10 minutes.
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const recent = await fetch(`${supaUrl}/rest/v1/auth_email_log?select=id&email=eq.${encodeURIComponent(email)}&created_at=gte.${since}`, { headers: dbHeaders });
    if (recent.ok && (await recent.json()).length >= 3) return json({ error: "Too many requests. Please wait a few minutes and try again.", code: "rate_limited" }, 429);
    await fetch(`${supaUrl}/rest/v1/auth_email_log`, { method: "POST", headers: { ...dbHeaders, Prefer: "return=minimal" }, body: JSON.stringify({ email, action }) });

    // For reset and resend the account must already exist (generate_link would otherwise create one).
    // Answer "ok" either way so the form can't be used to discover who has an account.
    let profileName = name;
    let profileLang = lang;
    if (action !== "signup") {
      const r = await fetch(`${supaUrl}/rest/v1/profiles?select=full_name,language&email=eq.${encodeURIComponent(email)}&limit=1`, { headers: dbHeaders });
      const rows = r.ok ? await r.json() : [];
      if (!rows.length) return json({ ok: true });
      profileName = rows[0].full_name || "";
      if (!body.language && (rows[0].language === "es" || rows[0].language === "de")) profileLang = rows[0].language;
    }

    // Asked again while a recent link is still unused: send that same link, so the earlier email keeps working too.
    if (action !== "signup" && origin.origin === SITE) {
      const r = await fetch(`${supaUrl}/rest/v1/rpc/recent_recovery_token`, { method: "POST", headers: dbHeaders, body: JSON.stringify({ p_email: email }) });
      const token = r.ok ? await r.json() : null;
      if (typeof token === "string" && token) {
        const reused = action === "recovery" ? `/reset-password?token_hash=${encodeURIComponent(token)}&type=recovery` : `/auth/confirm?token_hash=${encodeURIComponent(token)}&type=magiclink`;
        await sendResend(apiKey, email, buildEmail(action === "recovery" ? "recovery" : "signup", profileLang, profileName, `${SITE}${reused}`));
        return json({ ok: true });
      }
    }

    const kind: Kind = action === "recovery" ? "recovery" : "signup";
    const path = kind === "recovery" ? "/reset-password" : "/auth/confirm";
    const genBody: Record<string, unknown> = {
      type: action === "recovery" ? "recovery" : action === "signup" ? "signup" : "magiclink",
      email,
      redirect_to: `${origin.origin}${path}`,
    };
    if (action === "signup") { genBody.password = password; genBody.data = { full_name: name, language: lang }; }

    const generate = async () => {
      const res = await fetch(`${supaUrl}/auth/v1/admin/generate_link`, { method: "POST", headers: dbHeaders, body: JSON.stringify(genBody) });
      return { gen: res, genJson: await res.json().catch(() => ({})) };
    };
    const startedAt = Date.now();
    let { gen, genJson } = await generate();
    // Signing up again before confirming: Supabase keeps the first password, so save the one just typed. Changing a
    // password cancels the account's links, so a new one is generated afterwards.
    if (gen.ok && action === "signup" && Date.parse(genJson.created_at) < startedAt - 5000) {
      const put = await fetch(`${supaUrl}/auth/v1/admin/users/${genJson.id}`, { method: "PUT", headers: dbHeaders, body: JSON.stringify({ password }) });
      if (put.ok) ({ gen, genJson } = await generate());
      else { gen = put; genJson = await put.json().catch(() => ({})); }
    }
    if (!gen.ok) {
      const code = genJson?.error_code ?? genJson?.code;
      // Existing address on sign-up: the form behaves as if it worked (no account discovery), and the email tells
      // the account's owner that they already have one.
      if (action === "signup" && (code === "email_exists" || code === "user_already_exists")) {
        await sendResend(apiKey, email, buildEmail("exists", lang, "", `${SITE}/login`, `${SITE}/login?forgot=1`));
        return json({ ok: true });
      }
      if (code === "weak_password") return json({ error: "That password is too easy to guess. Try a longer one.", code: "weak_password" }, 400);
      console.error("generate_link failed", gen.status, JSON.stringify(genJson));
      throw new Error("Could not generate link");
    }
    const hashed = genJson.hashed_token ?? genJson.properties?.hashed_token;
    if (!hashed) throw new Error("generate_link returned no token");
    // Supabase checked the redirect against the project's allowed Redirect URLs (falling back to the Site URL),
    // so only ever trust the origin it hands back — never the one the browser sent.
    let validated = genJson.redirect_to ?? genJson.properties?.redirect_to;
    if (!validated) { try { validated = new URL(genJson.action_link ?? genJson.properties?.action_link).searchParams.get("redirect_to"); } catch { /* none */ } }
    const base = new URL(validated || origin.origin).origin;
    const verifyType = genBody.type as string;
    const link = `${base}${path}?token_hash=${encodeURIComponent(hashed)}&type=${verifyType}`;

    await sendResend(apiKey, email, buildEmail(kind, profileLang, profileName, link));
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ error: "We couldn’t send that email. Please try again." }, 500);
  }
});
