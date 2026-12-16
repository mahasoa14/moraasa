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

  let body: { confirmation?: string };
  try { body = await req.json(); } catch { return reply(400, { error: "Requête invalide." }); }
  if (body.confirmation !== "FAFAO_MPIKAMBANA_FITSAPANA") {
    return reply(400, { error: "Tsy voamarina ny fangatahana famafana." });
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: caller, error: callerError } = await admin.auth.getUser(match[1]);
  if (callerError || !caller.user) return reply(401, { error: "Tapitra ny session. Midira indray." });

  const { data: profile, error: profileError } = await admin
    .from("profiles").select("role, account_status").eq("id", caller.user.id).maybeSingle();
  if (profileError || profile?.role !== "super_admin" || profile?.account_status !== "active") {
    return reply(403, { error: "Super Admin mavitrika ihany no mahazo manao izany." });
  }

  const { data: members, error: membersError } = await admin
    .from("profiles").select("id, full_name, role").eq("role", "member").limit(21);
  if (membersError) return reply(500, { error: "Tsy afaka namaky ny lisitry ny mpikambana." });
  if ((members || []).length > 20) {
    return reply(409, { error: "Mihoatra ny 20 ny kaonty mpikambana. Natsahatra ny famafana mba hisorohana fahadisoana." });
  }
  if (!members?.length) return reply(200, { ok: true, deleted: 0, message: "Tsy misy kaonty mpikambana hofafana." });

  const deleted: string[] = [];
  for (const member of members) {
    if (member.role !== "member" || member.id === caller.user.id) continue;
    const { error } = await admin.auth.admin.deleteUser(member.id);
    if (error) {
      console.error("MoraAsa test-member cleanup stopped:", member.id, error.message);
      return reply(409, {
        ok: false,
        deleted: deleted.length,
        failed_member: member.full_name || member.id,
        error: "Nijanona ny famafana rehefa nisy kaonty tsy voafafa. Jereo ny lisitry ny mpikambana ary avereno rehefa voavaha ny antony.",
      });
    }
    deleted.push(member.id);
  }

  return reply(200, { ok: true, deleted: deleted.length, message: "Voafafa ny kaonty mpikambana fitsapana." });
});
