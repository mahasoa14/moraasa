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

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return reply(500, { error: "Configuration serveur incomplète." });

  const match = (req.headers.get("Authorization") || "").match(/^Bearer\\s+(.+)$/i);
  if (!match) return reply(401, { error: "Midira amin'ny kaonty Super Admin aloha." });

  let body: { user_id?: string };
  try {
    body = await req.json();
  } catch {
    return reply(400, { error: "Requête invalide." });
  }
  const targetId = String(body.user_id || "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(targetId)) {
    return reply(400, { error: "ID kaonty tsy marina." });
  }

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: caller, error: callerError } = await admin.auth.getUser(match[1]);
  if (callerError || !caller.user) return reply(401, { error: "Tapitra ny session. Midira indray." });

  const { data: callerProfile, error: callerProfileError } = await admin
    .from("profiles").select("role, account_status").eq("id", caller.user.id).maybeSingle();
  if (callerProfileError) return reply(500, { error: "Tsy afaka nanamarina ny Super Admin." });
  if (callerProfile?.role !== "super_admin" || callerProfile?.account_status !== "active") {
    return reply(403, { error: "Super Admin mavitrika ihany no mahazo mamafa kaonty." });
  }
  if (targetId === caller.user.id) return reply(403, { error: "Tsy azo fafana amin'ity fomba ity ny kaonty Super Admin tafiditra." });

  const { data: target, error: targetError } = await admin
    .from("profiles").select("id, full_name, role").eq("id", targetId).maybeSingle();
  if (targetError) return reply(500, { error: "Tsy afaka namaky ny kaonty hofafana." });
  if (!target) return reply(404, { error: "Tsy hita intsony io kaonty io." });
  const deletableRoles = ["member", "advertiser", "annonceur"];
  if (!deletableRoles.includes(String(target.role || "").toLowerCase())) {
    return reply(403, { error: "Kaonty mpikambana na annonceur ihany no azo fafana. Voaaro ny kaonty admin." });
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(targetId);
  if (deleteError) {
    console.error("MoraAsa account deletion failed:", targetId, deleteError.message);
    return reply(409, {
      error: "Tsy nahomby ny famafana tao amin'ny Auth: " + deleteError.message,
      diagnostic: { stage: "auth_delete" },
    });
  }

  return reply(200, {
    ok: true,
    deleted_user_id: targetId,
    message: "Voafafa ny kaonty " + (target.full_name || target.role) + ".",
  });
});
