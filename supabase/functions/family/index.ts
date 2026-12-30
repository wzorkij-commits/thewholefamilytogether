// Регистрация по почте и паролю без письма-подтверждения и сброс пароля хозяином.
// Аккаунт сам по себе прав не даёт: новичок ждёт приглашения или решения хозяина.
import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGINS = ["https://thewholefamilytogether.com", "https://www.thewholefamilytogether.com"];
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const headers = {
    "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Vary": "Origin",
    "Content-Type": "application/json",
  };
  const say = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return say(405, { error: "method" });

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return say(400, { error: "json" }); }

  if (b.action === "join") {
    const email = String(b.email ?? "").trim().toLowerCase();
    const password = String(b.password ?? "");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) return say(400, { error: "email" });
    if (password.length < 8 || password.length > 72) return say(400, { error: "password" });
    const { data: n, error: e1 } = await db.rpc("signups_last_hour");
    if (e1) return say(500, { error: "server" });
    if ((n ?? 0) >= 40) return say(429, { error: "busy" });
    const { error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) return /already|exists/i.test(error.message) ? say(409, { error: "exists" })
      : /password/i.test(error.message) ? say(400, { error: "password" }) : say(500, { error: "server" });
    return say(200, { ok: true });
  }

  if (b.action === "reset") {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer /, "");
    const { data: who } = await db.auth.getUser(token);
    if (!who?.user) return say(401, { error: "auth" });
    const { data: admin } = await db.from("family_admins").select("user_id").eq("user_id", who.user.id).maybeSingle();
    if (!admin) return say(403, { error: "owner" });
    const raw = crypto.getRandomValues(new Uint8Array(10));
    const password = [...raw].map((v) => "abcdefghjkmnpqrstuvwxyz23456789"[v % 31]).join("");
    const { error } = await db.auth.admin.updateUserById(String(b.id ?? ""), { password });
    return error ? say(400, { error: "user" }) : say(200, { password });
  }
  return say(400, { error: "action" });
});
