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

  const match = (req.headers.get("Authorization") || "").match(/^Bearer\s+(.+)$/i);
  if (!match) return reply(401, { error: "Midira amin'ny kaonty Super Admin aloha." });

  let body: { confirmation?: string; dry_run?: boolean };
  try {
    body = await req.json();
  } catch {
    return reply(400, { error: "Requête invalide." });
  }
  if (body.confirmation !== "FAFAO_MPIKAMBANA_FITSAPANA") {
    return reply(400, { error: "Tsy voamarina ny fangatahana famafana." });
  }

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: caller, error: callerError } = await admin.auth.getUser(match[1]);
  if (callerError || !caller.user) {
    console.error("MoraAsa cleanup auth check failed:", callerError?.message || "No user");
    return reply(401, { error: "Tapitra ny session. Midira indray." });
  }

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("role, account_status")
    .eq("id", caller.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("MoraAsa cleanup profile lookup failed:", {
      code: profileError.code,
      message: profileError.message,
      callerId: caller.user.id,
    });
    return reply(500, {
      error: "Nisy olana namaky ny mombamomba ny Super Admin.",
      diagnostic: { stage: "profile_lookup", code: profileError.code, message: profileError.message },
    });
  }
  if (!profile) {
    return reply(403, {
      error: "Tsy hita ao amin'ny profiles ny kaonty Super Admin tafiditra.",
      diagnostic: { stage: "profile_not_found" },
    });
  }
  if (profile.role !== "super_admin") {
    return reply(403, {
      error: "Tsy manana role Super Admin ity kaonty ity.",
      diagnostic: { stage: "role_check", role: profile.role ?? null },
    });
  }
  if (profile.account_status !== "active") {
    return reply(403, {
      error: "Tsy mavitrika ny kaonty Super Admin.",
      diagnostic: { stage: "account_status_check", account_status: profile.account_status ?? null },
    });
  }

  // Strict allowlist: delete only the three test accounts identified by the
  // visible UUID prefixes. Never delete every member account.
  const targetPrefixes = ["43fdf663", "e680b76c", "a253c686"];
  const { data: allMembers, error: membersError } = await admin
    .from("profiles")
    .select("id, full_name, role")
    .eq("role", "member")
    .limit(1000);
  if (membersError) {
    console.error("MoraAsa cleanup member lookup failed:", membersError.message);
    return reply(500, { error: "Tsy afaka namaky ny lisitry ny mpikambana." });
  }

  const targets = targetPrefixes.map((prefix) => {
    const matches = (allMembers || []).filter((member) =>
      member.role === "member" && member.id.startsWith(prefix)
    );
    return { prefix, member: matches.length === 1 ? matches[0] : null, matches: matches.length };
  });
  const unresolved = targets.filter((target) => target.matches !== 1);
  if (unresolved.length) {
    return reply(409, {
      error: "Tsy voamarina mazava ireo kaonty fitsapana telo. Tsy nisy kaonty voafafa.",
      diagnostic: { stage: "test_member_allowlist", unresolved: unresolved.map(({ prefix, matches }) => ({ prefix, matches })) },
    });
  }

  const members = targets.map((target) => target.member!).filter((member) =>
    member.role === "member" && member.id !== caller.user.id
  );
  if (members.length !== 3) {
    return reply(409, { error: "Tsy mifanaraka amin'ireo kaonty fitsapana telo ny lisitra. Tsy nisy kaonty voafafa." });
  }

  if (body.dry_run === true) {
    return reply(200, {
      ok: true,
      dry_run: true,
      eligible: members.length,
      message: "Voamarina ireo kaonty fitsapana telo. Tsy nisy kaonty voafafa.",
    });
  }

  const deleted: string[] = [];
  for (const member of members) {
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

  return reply(200, {
    ok: true,
    deleted: deleted.length,
    message: "Voafafa ireo kaonty fitsapana telo.",
  });
});
