import { createSession, sessionCookie, json } from "./_auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: "Admin login is not configured yet. Set the ADMIN_PASSWORD secret in Cloudflare Pages." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid request." }, 400); }
  const password = typeof body.password === "string" ? body.password : "";
  if (password.length < 1 || password.length > 200) return json({ error: "Enter your admin password." }, 400);
  const expected = new TextEncoder().encode(env.ADMIN_PASSWORD);
  const supplied = new TextEncoder().encode(password);
  let diff = expected.length ^ supplied.length;
  for (let i = 0; i < Math.max(expected.length, supplied.length); i++) diff |= (expected[i] || 0) ^ (supplied[i] || 0);
  if (diff !== 0) return json({ error: "Incorrect password. Please try again." }, 401);
  const token = await createSession(env.ADMIN_PASSWORD);
  return json({ success: true }, 200, { "Set-Cookie": sessionCookie(token) });
}
