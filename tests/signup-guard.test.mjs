import assert from "node:assert/strict";
import test from "node:test";
import { checkSignup, verifyTurnstile } from "../supabase/functions/send-auth-email/signup-guard.ts";

const person = { name: "Sandra Burnett", email: "sandra@example.com", elapsedMs: 20000 };

test("turns away sign-ups that look like the December 2026 bot", () => {
  assert.equal(checkSignup({ ...person, name: "clgFEefXhmIOPbiPg" }), "suspicious");
  assert.equal(checkSignup({ ...person, email: "a.b.c.d.e.fg.h@gmail.com" }), "suspicious");
  assert.equal(checkSignup({ ...person, elapsedMs: 600 }), "too_fast");
});

test("lets real people through", () => {
  assert.equal(checkSignup(person), "ok");
  assert.equal(checkSignup({ ...person, elapsedMs: undefined }), "ok");
  for (const name of ["William", "McDonald", "JeanPierre", "MacDonaldMcLeod", "WILLIAM FUSSELL", "María-José", "Müller", "محمد", "Christopherson"]) {
    assert.equal(checkSignup({ ...person, name }), "ok", name);
  }
  for (const email of ["j.r.r.tolkien@gmail.com", "first.last+bible@gmail.com", "a.b.c.d.e.f.g@company.com"]) {
    assert.equal(checkSignup({ ...person, email }), "ok", email);
  }
});

test("checks Turnstile tokens with Cloudflare, and lets people in if Cloudflare is down", async () => {
  const reply = (body, status = 200) => async () => new Response(JSON.stringify(body), { status });
  assert.equal(await verifyTurnstile("s", "token", undefined, reply({ success: true })), true);
  assert.equal(await verifyTurnstile("s", "token", undefined, reply({ success: false })), false);
  assert.equal(await verifyTurnstile("s", "", undefined, reply({ success: true })), false);
  assert.equal(await verifyTurnstile("s", "token", undefined, reply({}, 503)), true);
  assert.equal(await verifyTurnstile("s", "token", undefined, async () => { throw new Error("offline"); }), true);
});
