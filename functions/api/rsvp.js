export async function onRequestGet({ request, env }) {
  if (!env.DB) return Response.json({ error: "Wedding database is not connected yet." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  try {
    if (new URL(request.url).searchParams.get('count') !== '0') {
      await env.DB.prepare("UPDATE wedding_site_stats SET visits = visits + 1, updated_at = CURRENT_TIMESTAMP WHERE id = 1").run();
    }
    const stats = await env.DB.prepare("SELECT visits FROM wedding_site_stats WHERE id = 1").first();
    return Response.json(stats || { visits: 0 }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: "Wedding visit counter is temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return Response.json({ error: "Wedding response service is not connected yet. Please contact the family directly." }, { status: 503 });
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.replace(/[^0-9+]/g, "") : "";
  const attendance = body.attendance;
  const mood = typeof body.mood === "string" ? body.mood.trim() : "";
  const wish = typeof body.wish === "string" ? body.wish.trim().slice(0, 500) : "";
  if (body.website) return Response.json({ error: "Unable to submit this response." }, { status: 400 });
  if (name.length < 2 || name.length > 80) return Response.json({ error: "Please enter your name (2–80 characters)." }, { status: 400 });
  if (!/^[0-9+]{10,15}$/.test(phone)) return Response.json({ error: "Please enter a valid contact number." }, { status: 400 });
  if (!["yes", "no", "maybe"].includes(attendance)) return Response.json({ error: "Please select your attendance." }, { status: 400 });
  if (!["Excited to celebrate", "Ready to dance", "Family time", "Blessings & smiles"].includes(mood)) return Response.json({ error: "Please choose your wedding mood." }, { status: 400 });
  try {
    await env.DB.prepare("INSERT INTO wedding_rsvps (guest_name, phone, attendance, mood, wish) VALUES (?, ?, ?, ?, ?)").bind(name, phone, attendance, mood, wish).run();
    const stats = await env.DB.prepare("SELECT visits FROM wedding_site_stats WHERE id = 1").first();
    return Response.json({ success: true, stats: stats || { visits: 0 } }, { status: 201 });
  } catch (error) {
    return Response.json({ error: "Your response could not be saved right now. Please try again later." }, { status: 503 });
  }
}
