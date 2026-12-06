// /api/backup — облачная копия по коду восстановления (без регистрации)
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";

const store = () => getStore({ name: "khatm-backup", consistency: "strong" });
const CODE = /^KHTM(-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}){3}$/;   // 12 случайных символов ≈ 60 бит
const keyFor = code => "bk_" + createHash("sha256").update(code).digest("hex").slice(0, 48);
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const MAX = 256 * 1024;
const marks = d => (d.cycles || []).reduce((t, c) => t + (Array.isArray(c) ? c.filter(Boolean).length : 0), 0);

export default async (req) => {
  const url = new URL(req.url);
  if (req.method === "GET") {
    const code = String(url.searchParams.get("code") || "").toUpperCase().trim();
    if (!CODE.test(code)) return json({ error: "bad code" }, 400);
    const rec = await store().get(keyFor(code), { type: "json" });
    if (!rec) return json({ error: "not found" }, 404);
    return json({ ok: true, updated: rec.updated, data: rec.data });
  }
  if (req.method === "POST") {
    const text = await req.text();
    if (text.length > MAX) return json({ error: "too large" }, 413);
    let body; try { body = JSON.parse(text); } catch (_) { return json({ error: "bad json" }, 400); }
    const code = String(body.code || "").toUpperCase().trim();
    const d = body.data;
    if (!CODE.test(code)) return json({ error: "bad code" }, 400);
    if (!d || d.app !== "quran-paras" || !Array.isArray(d.cycles) || !d.cycles.length || d.cycles.length > 500) return json({ error: "bad data" }, 400);
    const st = store(), key = keyFor(code);
    const old = await st.get(key, { type: "json" });
    // предыдущую версию держим отдельно, если новая вдруг сильно «похудела»
    if (old && old.data && marks(old.data) > marks(d) + 5) await st.setJSON(key + "_prev", old);
    const updated = new Date().toISOString();
    await st.setJSON(key, { data: d, updated });
    return json({ ok: true, updated });
  }
  return json({ error: "method" }, 405);
};

export const config = { path: "/api/backup" };
