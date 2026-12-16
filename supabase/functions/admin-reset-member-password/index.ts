import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

function reply(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply(405, { error: "Méthode non autorisée." });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    console.error("MoraAsa admin-reset-member-password: missing server configuration.");
    return reply(500, { error: "Configuration serveur incomplète." });
  }

  const authorization = req.headers.get("Authorization") || "";
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) return reply(401, { error: "Mila miditra amin'ny kaonty Super Admin aloha." });

  let body: { user_id?: string; new_password?: string };
  try { body = await req.json(); } catch { return reply(400, { error: "Requête invalide." }); }

  const userId = typeof body.user_id === "string" ? body.user_id.trim() : "";
  const newPassword = typeof body.new_password === "string" ? body.new_password : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
    return reply(400, { error: "ID mpikambana tsy manan-kery." });
  }
  if (newPassword.length < 8 || newPassword.length > 72) {
    return reply(400, { error: "Tokony ho 8–72 tarehintsoratra ny tenimiafina vaovao." });
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: callerData, error: callerError } = await admin.auth.getUser(tokenMatch[1]);
  if (callerError || !callerData.user) return reply(401, { error: "Tapitra na tsy manan-kery ny fidirana. Midira indray." });

  const { data: callerProfile, error: callerProfileError } = await admin
    .from("profiles")
    .select("role, account_status")
    .eq("id", callerData.user.id)
    .maybeSingle();
  if (callerProfileError || callerProfile?.role !== "super_admin" || callerProfile?.account_status !== "active") {
    return reply(403, { error: "Tsy manana zo hanao izany ity kaonty ity." });
  }

  const { data: targetProfile, error: targetProfileError } = await admin
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  if (targetProfileError || targetProfile?.role !== "member") {
    return reply(404, { error: "Tsy hita ilay mpikambana na tsy kaonty mpikambana izy." });
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(userId, { password: newPassword });
  if (updateError) {
    console.error("MoraAsa admin password reset failed:", updateError.message);
    return reply(400, { error: "Tsy afaka nanova ny tenimiafina. Hamarino indray ny fangatahana." });
  }

  return reply(200, { ok: true, message: "Voavaova ny tenimiafin'ny mpikambana." });
});
