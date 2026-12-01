import type { Context, Next } from "hono";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseKey =
  process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || "";
const adminEmail = (
  process.env.ADMIN_EMAIL || "aakankshakpoojari265@gmail.com"
).toLowerCase();

export async function requireAdmin(c: Context, next: Next) {
  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized: Missing bearer token" }, 401);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return c.json({ error: "Unauthorized: Empty token" }, 401);
  }

  if (!supabaseUrl || !supabaseKey) {
    return c.json(
      { error: "Server misconfiguration: Supabase credentials missing" },
      500
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) {
    return c.json({ error: "Unauthorized: Invalid or expired session" }, 401);
  }

  const userEmail = (data.user.email || "").toLowerCase();
  if (userEmail !== adminEmail) {
    return c.json(
      { error: "Forbidden: You are not authorized to modify this portfolio" },
      403
    );
  }

  c.set("adminUser", data.user);
  await next();
}
