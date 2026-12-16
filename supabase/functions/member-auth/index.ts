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

function normalizePhone(value: unknown): string {
  if (typeof value !== "string") return "";
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 10) digits = "261" + digits.slice(1);
  if (!digits.startsWith("261") && digits.length >= 9 && digits.length <= 12) digits = "261" + digits;
  return /^261\d{9}$/.test(digits) ? "+" + digits : "";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply(405, { error: "Méthode non autorisée." });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !serviceKey || !anonKey) {
    console.error("MoraAsa member-auth: required Supabase environment variable is missing.");
    return reply(500, { error: "Configuration serveur incomplète. Contactez le support." });
  }

  let body: { action?: string; full_name?: string; phone?: string; password?: string };
  try { body = await req.json(); } catch { return reply(400, { error: "Requête invalide." }); }

  const action = body.action;
  const phone = normalizePhone(body.phone);
  const password = typeof body.password === "string" ? body.password : "";
  if (!phone) return reply(400, { error: "Ampidiro nomerao finday Malagasy manan-kery. Ohatra: 034 00 000 00." });
  if (password.length < 8 || password.length > 72) {
    return reply(400, { error: "Ny tenimiafina dia tokony ho 8–72 tarehintsoratra." });
  }

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  if (action === "signup") {
    const fullName = typeof body.full_name === "string" ? body.full_name.trim().replace(/\s+/g, " ") : "";
    if (fullName.length < 2 || fullName.length > 100) {
      return reply(400, { error: "Ampidiro ny anarana feno (2–100 tarehintsoratra)." });
    }
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      phone,
      password,
      phone_confirm: true,
      user_metadata: { full_name: fullName, account_type: "member", phone },
    });
    if (createError || !created.user) {
      const message = createError?.message || "Tsy afaka namorona kaonty.";
      const lowerMessage = message.toLowerCase();
      const duplicate = lowerMessage.includes("already") || lowerMessage.includes("registered") || lowerMessage.includes("exists");
      console.error("MoraAsa member-auth signup createUser failed:", message);
      return reply(duplicate ? 409 : 400, {
        error: duplicate ? "Efa misy kaonty mampiasa io nomerao io." : message,
      });
    }
    // Update only full_name; preserve the existing role and account_status.
    const { error: profileNameError } = await admin
      .from("profiles")
      .update({ full_name: fullName })
      .eq("id", created.user.id);
    if (profileNameError) console.error("MoraAsa profile full_name update failed:", profileNameError.message);
    return reply(201, { ok: true, message: "Voaforona ny kaonty. Midira amin’ny nomerao sy ny tenimiafinao." });
  }

  if (action === "login") {
    const publicClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: signedIn, error: signInError } = await publicClient.auth.signInWithPassword({ phone, password });
    if (signInError || !signedIn.session) {
      console.error("MoraAsa member-auth login failed:", signInError?.message || "No session returned");
      return reply(401, { error: "Diso ny nomerao na ny tenimiafina." });
    }
    return reply(200, { session: signedIn.session });
  }

  return reply(400, { error: "Action tsy fantatra." });
});
