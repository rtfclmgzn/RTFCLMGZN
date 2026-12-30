// Cloudflare Pages Function — finish a GUEST checkout by signing the buyer in.
// Route: POST /api/billing/claim   body {cs:"cs_..."}   (2026-12-30)
// -> 200 {ok:true, signedIn:true}                    a new account, now signed in
// -> 200 {ok:true, signedIn:false, emailed:true}     the email already had an account
// -> 4xx {ok:false, error}
//
// A guest pays on Stripe and comes back to /account?checkout=success&cs=<id>.
// The Checkout Session id is unguessable and only ever travels in that redirect,
// so holding it is good evidence that you are the person who just paid. Even so:
//
//  * The session must be complete and paid, and opened as a guest checkout here.
//  * It is honoured once (checkout_claims) and only within 3 hours of checkout.
//  * It signs you in ONLY to an account that this checkout created. If the email
//    already belonged to someone, a sign-in link goes to that inbox instead —
//    otherwise anyone could type a stranger's email at Stripe, pay $4, and walk
//    into their account.
//
// Access itself is granted by the webhook. This endpoint also grants it (same,
// idempotent write) so a buyer who beats the webhook back to the site is not
// shown a "you're on Free" screen for the seconds it takes to arrive.
import { stripeConfigured, stripeCall, grantPlus, json } from "../_lib/billing.js";
import { sha256Hex, randomSecret, sessionCookieHeader } from "../_lib/auth.js";
import { sendEmail, magicLinkEmail } from "../_lib/resend.js";

const DDL = "CREATE TABLE IF NOT EXISTS checkout_claims (cs_hash TEXT PRIMARY KEY, created_at TEXT NOT NULL DEFAULT (datetime('now')))";

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.DB || !stripeConfigured(env)) return json({ ok: false, error: "not-configured" }, 503);
  let body = {};
  try { body = await request.json(); } catch { /* handled below */ }
  const cs = String(body.cs || "");
  if (!/^cs_(live|test)_[A-Za-z0-9]+$/.test(cs)) return json({ ok: false, error: "bad-session" }, 400);

  let session;
  try { session = await stripeCall(env, `checkout/sessions/${cs}`); }
  catch { return json({ ok: false, error: "not-found" }, 404); }

  const meta = session.metadata || {};
  if (meta.guest !== "1") return json({ ok: false, error: "not-guest" }, 400);
  if (session.status !== "complete" || !["paid", "no_payment_required"].includes(session.payment_status)) {
    return json({ ok: false, error: "not-paid" }, 402);
  }
  if (!session.created || Date.now() / 1000 - session.created > 3 * 3600) {
    return json({ ok: false, error: "expired" }, 410);
  }
  const email = String((session.customer_details && session.customer_details.email) || "").trim().toLowerCase();
  if (!email) return json({ ok: false, error: "no-email" }, 400);

  await env.DB.prepare(DDL).run();
  const csHash = await sha256Hex(cs);
  try {
    await env.DB.prepare("INSERT INTO checkout_claims (cs_hash) VALUES (?)").bind(csHash).run();
  } catch {
    return json({ ok: false, error: "already-claimed" }, 409);
  }

  // Did this checkout create the account, or did the email already exist?
  const before = await env.DB.prepare("SELECT id, created_at FROM users WHERE email=?").bind(email).first();
  let userId, isNew;
  if (before) {
    const made = Date.parse(String(before.created_at).replace(" ", "T") + "Z") / 1000;
    isNew = !isNaN(made) && made >= session.created - 120;   // created by the webhook for this purchase
    userId = before.id;
  } else {
    userId = crypto.randomUUID();
    await env.DB.prepare("INSERT INTO users (id, email) VALUES (?, ?) ON CONFLICT(email) DO NOTHING").bind(userId, email).run();
    const row = await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(email).first();
    userId = row.id; isNew = true;
  }
  if (session.customer) {
    await env.DB.prepare("UPDATE users SET stripe_customer_id=COALESCE(stripe_customer_id, ?) WHERE id=?")
      .bind(session.customer, userId).run();
  }
  await grantPlus(env, userId, "stripe", null);

  if (!isNew) {
    // Existing account: never sign in from here. Send the owner of the inbox a link.
    if (env.RESEND_API_KEY) {
      const token = randomSecret();
      await env.DB.prepare(
        "INSERT INTO login_tokens (token_hash, email, expires_at, request_ip_hash) VALUES (?, ?, datetime('now','+15 minutes'), NULL)"
      ).bind(await sha256Hex(token), email).run();
      const u = new URL(request.url); u.pathname = "/api/auth/verify"; u.search = "?token=" + encodeURIComponent(token);
      const { subject, html, text } = magicLinkEmail(u.toString());
      try { await sendEmail(env, { to: email, subject, html, text }); } catch { /* the account page offers a resend */ }
    }
    return json({ ok: true, signedIn: false, emailed: true, email });
  }

  const secret = randomSecret();
  await env.DB.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, datetime('now','+30 days'))")
    .bind(await sha256Hex(secret), userId).run();
  return new Response(JSON.stringify({ ok: true, signedIn: true, email }), {
    status: 200,
    headers: { "content-type": "application/json", "cache-control": "no-store", "Set-Cookie": sessionCookieHeader(secret, 2592000) },
  });
}
