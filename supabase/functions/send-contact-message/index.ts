// Contact form handler: validates, saves the message, emails the ministry (required) and sends the
// sender a confirmation (best effort). Sent through Resend from the verified mailappsender.com domain.
// Secret required: RESEND_API_KEY. SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const FROM_ADDRESS = "Elevation Bible Study <noreply@mailappsender.com>";
const REPLY_TO = "rocktorock8@gmail.com";
const ADMIN_EMAIL = "rocktorock8@gmail.com";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// Brand palette (inline hex only — email clients strip CSS variables).
const C = {
  page: "#f6f7f5", ink: "#14252e", primary: "#203f4b", primaryDark: "#14252e",
  accent: "#d9c39b", accentDark: "#9b7844", muted: "#748075", line: "#e3e7e5", soft: "#f6f7f5", body: "#4a5b62",
};
const FONT = "'DM Sans',Helvetica,Arial,sans-serif";
const HEAD_FONT = "'Manrope',Helvetica,Arial,sans-serif";

type Lang = "en" | "es" | "de";
const TAGLINE: Record<Lang, string> = { en: "The Thousand-Foot View", es: "La perspectiva desde lo alto", de: "Der Blick aus der Höhe" };
const TOPICS: Record<string, Record<Lang, string>> = {
  study: { en: "A Bible study question", es: "Una pregunta sobre el estudio bíblico", de: "Eine Frage zum Bibelstudium" },
  membership: { en: "Membership & access", es: "Membresía y acceso", de: "Mitgliedschaft und Zugang" },
  translation: { en: "Languages & translation", es: "Idiomas y traducción", de: "Sprachen und Übersetzung" },
  general: { en: "Something else", es: "Otro tema", de: "Ein anderes Anliegen" },
};

const notMonitored = (lang: Lang) => ({
  en: `These emails aren’t monitored. To reach us, just hit reply or email <a href="mailto:${REPLY_TO}" style="color:${C.accent};">${REPLY_TO}</a>.`,
  es: `Estos correos no se supervisan. Para contactarnos, simplemente responde o escribe a <a href="mailto:${REPLY_TO}" style="color:${C.accent};">${REPLY_TO}</a>.`,
  de: `Diese E-Mails werden nicht überwacht. Antworte einfach auf diese E-Mail oder schreibe an <a href="mailto:${REPLY_TO}" style="color:${C.accent};">${REPLY_TO}</a>.`,
}[lang]);
const notMonitoredText = (lang: Lang) => ({
  en: `These emails aren't monitored. To reach us, just hit reply or email ${REPLY_TO}.`,
  es: `Estos correos no se supervisan. Para contactarnos, simplemente responde o escribe a ${REPLY_TO}.`,
  de: `Diese E-Mails werden nicht überwacht. Antworte einfach auf diese E-Mail oder schreibe an ${REPLY_TO}.`,
}[lang]);

function shell(opts: { preheader: string; badge: string; heading: string; content: string; lang: Lang }) {
  return `<!DOCTYPE html>
<html lang="${opts.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(opts.heading)}</title></head>
<body style="margin:0;padding:0;background:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page};">${esc(opts.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page};padding:32px 12px;"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(20,37,46,0.08);">
<tr><td style="background:${C.primary};background-image:linear-gradient(135deg,${C.primary},${C.primaryDark});padding:30px 36px;border-bottom:3px solid ${C.accent};">
<div style="font-family:${HEAD_FONT};font-size:22px;font-weight:700;letter-spacing:-.01em;color:${C.accent};">Elevation Bible Study</div>
<div style="font-family:${FONT};font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#c9d3d8;margin-top:6px;">${TAGLINE[opts.lang]}</div>
</td></tr>
<tr><td style="padding:36px 36px 8px;font-family:${FONT};color:${C.ink};">
<span style="display:inline-block;background:${C.accent};color:${C.primary};font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding:6px 12px;border-radius:999px;">${esc(opts.badge)}</span>
<h1 style="margin:18px 0 18px;font-family:${HEAD_FONT};font-size:28px;line-height:1.2;font-weight:700;letter-spacing:-.02em;color:${C.ink};">${esc(opts.heading)}</h1>
${opts.content}
</td></tr>
<tr><td style="background:${C.primary};padding:26px 36px;font-family:${FONT};font-size:12px;line-height:1.7;color:#c9d3d8;">
${notMonitored(opts.lang)}<br><span style="color:#98acb0;">Elevation Bible Study</span>
</td></tr>
</table></td></tr></table></body></html>`;
}

const row = (label: string, value: string) =>
  `<tr><td style="padding:12px 0;border-bottom:1px solid ${C.line};width:110px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:${C.muted};vertical-align:top;">${label}</td><td style="padding:12px 0;border-bottom:1px solid ${C.line};font-size:14px;color:${C.ink};">${value}</td></tr>`;

function adminEmail(d: { name: string; email: string; topic: string; message: string; lang: Lang }) {
  const first = d.name.trim().split(/\s+/)[0] || d.name;
  const topicLabel = TOPICS[d.topic]?.en ?? d.topic;
  const subject = `New message from ${d.name} — ${topicLabel}`;
  const content = `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px;">
${row("From", esc(d.name))}${row("Email", `<a href="mailto:${esc(d.email)}" style="color:${C.primary};">${esc(d.email)}</a>`)}${row("Topic", esc(topicLabel))}${row("Language", d.lang.toUpperCase())}
</table>
<div style="background:${C.soft};border-left:4px solid ${C.accent};padding:16px 18px;border-radius:0 6px 6px 0;font-size:15px;line-height:1.7;color:${C.ink};white-space:pre-wrap;">${esc(d.message)}</div>
<div style="margin:28px 0 36px;"><a href="mailto:${esc(d.email)}?subject=${encodeURIComponent("Re: " + topicLabel)}" style="display:inline-block;background:${C.primary};color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:14px 26px;border-radius:6px;">Reply to ${esc(first)}</a></div>`;
  const html = shell({ preheader: `${d.name}: ${d.message.slice(0, 90)}`, badge: "New message", heading: `${first} wrote in.`, content, lang: "en" });
  const text = `New message — Elevation Bible Study\n\nFrom: ${d.name}\nEmail: ${d.email}\nTopic: ${topicLabel}\nLanguage: ${d.lang.toUpperCase()}\n\n${d.message}\n\n---\n${notMonitoredText("en")}`;
  return { subject, html, text };
}

const COPY: Record<Lang, {
  subject: string; badge: string; heading: (n: string) => string; intro: string; yourMessage: string;
  nextTitle: string; steps: [string, string][]; valuesTitle: string; values: string[]; verse: string; preheader: string;
}> = {
  en: {
    subject: "We received your message — Elevation Bible Study", badge: "Message received",
    heading: (n) => `Thank you, ${n}.`, preheader: "We got your message and will be in touch soon.",
    intro: "Your message reached us. Here’s a copy of what you sent:", yourMessage: "Your message",
    nextTitle: "What happens next",
    steps: [["We read it.", "Every message is read personally."], ["We reply by email.", "Look for a response from this same address — you can reply right here."], ["Keep studying.", "While you wait, explore the studies and see Scripture in context."]],
    valuesTitle: "How we read the Bible", values: ["Context first", "The proper order", "Scripture with Scripture", "History & language"],
    verse: "“Rightly dividing the word of truth.” — 2 Timothy 2:15",
  },
  es: {
    subject: "Recibimos tu mensaje — Elevation Bible Study", badge: "Mensaje recibido",
    heading: (n) => `Gracias, ${n}.`, preheader: "Recibimos tu mensaje y pronto nos pondremos en contacto.",
    intro: "Tu mensaje nos llegó. Esta es una copia de lo que enviaste:", yourMessage: "Tu mensaje",
    nextTitle: "Qué sigue",
    steps: [["Lo leemos.", "Cada mensaje se lee personalmente."], ["Respondemos por correo.", "Busca la respuesta desde esta misma dirección; puedes responder aquí mismo."], ["Sigue estudiando.", "Mientras esperas, explora los estudios y ve la Escritura en contexto."]],
    valuesTitle: "Cómo leemos la Biblia", values: ["El contexto primero", "El orden correcto", "Escritura con Escritura", "Historia e idioma"],
    verse: "«Que usa bien la palabra de verdad». — 2 Timoteo 2:15",
  },
  de: {
    subject: "Wir haben deine Nachricht erhalten — Elevation Bible Study", badge: "Nachricht erhalten",
    heading: (n) => `Danke, ${n}.`, preheader: "Wir haben deine Nachricht erhalten und melden uns bald.",
    intro: "Deine Nachricht ist bei uns angekommen. Hier ist eine Kopie:", yourMessage: "Deine Nachricht",
    nextTitle: "Wie es weitergeht",
    steps: [["Wir lesen sie.", "Jede Nachricht wird persönlich gelesen."], ["Wir antworten per E-Mail.", "Achte auf eine Antwort von dieser Adresse – du kannst direkt hier antworten."], ["Studiere weiter.", "Entdecke in der Zwischenzeit die Studien und sieh die Schrift im Zusammenhang."]],
    valuesTitle: "Wie wir die Bibel lesen", values: ["Kontext zuerst", "Die richtige Reihenfolge", "Schrift mit Schrift", "Geschichte und Sprache"],
    verse: "„Das Wort der Wahrheit recht teilen.“ — 2. Timotheus 2:15",
  },
};

function confirmationEmail(d: { name: string; message: string; lang: Lang }) {
  const t = COPY[d.lang];
  const first = d.name.trim().split(/\s+/)[0] || d.name;
  const steps = t.steps.map(([lead, rest], i) =>
    `<tr><td style="width:36px;vertical-align:top;padding:8px 0;"><div style="width:26px;height:26px;border-radius:13px;background:${C.accent};color:${C.primary};font-weight:700;font-size:13px;line-height:26px;text-align:center;">${i + 1}</div></td><td style="padding:8px 0;font-size:14px;line-height:1.65;color:${C.body};"><strong style="color:${C.ink};">${esc(lead)}</strong> ${esc(rest)}</td></tr>`).join("");
  const values = t.values.map((v) => `<span style="display:inline-block;border:1px solid ${C.accent};color:${C.accent};font-size:12px;font-weight:600;padding:5px 12px;border-radius:999px;margin:0 6px 8px 0;">${esc(v)}</span>`).join("");
  const content = `
<p style="margin:0 0 18px;font-size:15px;line-height:1.7;color:${C.body};">${esc(t.intro)}</p>
<div style="background:${C.soft};border-left:4px solid ${C.accent};padding:16px 18px;border-radius:0 6px 6px 0;font-size:14px;line-height:1.7;color:${C.ink};white-space:pre-wrap;margin:0 0 30px;">${esc(d.message)}</div>
<h2 style="margin:0 0 8px;font-family:${HEAD_FONT};font-size:18px;color:${C.ink};">${esc(t.nextTitle)}</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 30px;">${steps}</table>
<div style="background:${C.primary};background-image:linear-gradient(135deg,${C.primary},${C.primaryDark});border-radius:10px;padding:24px 26px;margin:0 0 36px;">
<div style="font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:${C.accent};font-weight:700;margin:0 0 14px;">${esc(t.valuesTitle)}</div>${values}
<div style="font-family:Georgia,'Playfair Display',serif;font-style:italic;font-size:14px;color:#c9d3d8;margin-top:8px;">${esc(t.verse)}</div></div>`;
  const html = shell({ preheader: t.preheader, badge: t.badge, heading: t.heading(first), content, lang: d.lang });
  const text = `${t.heading(first)}\n\n${t.intro}\n\n${d.message}\n\n${t.nextTitle}:\n${t.steps.map(([a, b], i) => `${i + 1}. ${a} ${b}`).join("\n")}\n\n---\n${notMonitoredText(d.lang)}`;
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
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return json({ error: "Invalid request." }, 400);
    // Honeypot: real people never fill this hidden field. Pretend success so bots learn nothing.
    if (typeof body.website === "string" && body.website.trim()) return json({ ok: true });

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const message = String(body.message ?? "").trim();
    const topic = typeof body.topic === "string" && body.topic in TOPICS ? body.topic : "general";
    const lang: Lang = body.language === "es" || body.language === "de" ? body.language : "en";
    if (!name || name.length > 120) return json({ error: "Please enter your name (120 characters max)." }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ error: "Please enter a valid email address." }, 400);
    if (message.length < 5 || message.length > 5000) return json({ error: "Your message must be between 5 and 5000 characters." }, 400);

    const apiKey = Deno.env.get("RESEND_API_KEY");
    const supaUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!apiKey || !supaUrl || !serviceKey) throw new Error("Server is missing configuration (RESEND_API_KEY).");
    const dbHeaders = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json" };

    // Basic abuse guard: at most 3 messages per address in 10 minutes.
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const recent = await fetch(`${supaUrl}/rest/v1/contact_messages?select=id&email=eq.${encodeURIComponent(email)}&created_at=gte.${since}`, { headers: dbHeaders });
    if (recent.ok && (await recent.json()).length >= 3) return json({ error: "Too many messages from this address. Please try again in a few minutes." }, 429);

    const saved = await fetch(`${supaUrl}/rest/v1/contact_messages`, {
      method: "POST",
      headers: { ...dbHeaders, Prefer: "return=minimal" },
      body: JSON.stringify({ name, email, topic, message, language: lang }),
    });
    if (!saved.ok) throw new Error(`Could not save message: ${saved.status} ${await saved.text()}`);

    // Required: the ministry must be told. Failure surfaces to the visitor so they can retry.
    await sendResend(apiKey, ADMIN_EMAIL, adminEmail({ name, email, topic, message, lang }));
    // Best effort: never block the response on the visitor's confirmation.
    try { await sendResend(apiKey, email, confirmationEmail({ name, message, lang })); }
    catch (err) { console.error("Confirmation email failed", err); }

    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ error: "We couldn’t send your message. Please try again." }, 500);
  }
});
