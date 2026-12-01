import { isAuthorized, json } from "./_auth.js";

export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: "Admin login is not configured. Add the ADMIN_PASSWORD secret in Cloudflare Pages." }, 503);
  if (!await isAuthorized(request, env.ADMIN_PASSWORD)) return json({ error: "Please log in again." }, 401);
  if (!env.DB) return json({ error: "Database binding DB is not available in this deployment. Check the D1 binding in Cloudflare Pages." }, 503);
  try {
    const [stats, totals, rows] = await Promise.all([
      env.DB.prepare("SELECT visits FROM wedding_site_stats WHERE id = 1").first(),
      env.DB.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN attendance = 'yes' THEN 1 ELSE 0 END) AS yes, SUM(CASE WHEN attendance = 'no' THEN 1 ELSE 0 END) AS no, SUM(CASE WHEN attendance = 'maybe' THEN 1 ELSE 0 END) AS maybe FROM wedding_rsvps").first(),
      env.DB.prepare("SELECT id, guest_name, phone, attendance, mood, wish, created_at FROM wedding_rsvps ORDER BY id DESC LIMIT 500").all()
    ]);
    return json({ visits: stats?.visits ?? 0, totals: totals || { total: 0, yes: 0, no: 0, maybe: 0 }, guests: rows?.results || [] });
  } catch (error) {
    return json({ error: "Could not read wedding records. Check that the D1 tables and binding are set up." }, 503);
  }
}
