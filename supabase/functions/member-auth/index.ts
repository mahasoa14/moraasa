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
  let digits = value.trim().replace(/[\\s().-]/g, "").replace(/^\\+/, "");
  if (digits.startsWith("0")) digits = "261" + digits.slice(1);
  if (!/^2613\\d{8}$/.test(digits)) return "";
  return digits;
}

function normalizeLegacyName(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.normalize("NFKC").trim().replace(/\\s+/g, " ").toLocaleLowerCase("fr");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply(405, { error: "Méthode tsy ekena." });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !serviceKey || !anonKey) {
    return reply(500, { error: "Tsy feno ny fikirakirana serveur." });
  }

  let body: { action?: string; phone?: string; fullName?: string; password?: string };
  try { body = await req.json(); } catch { return reply(400, { error: "Requête tsy mety." }); }

  const action = body.action;
  const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
  const normalizedPhone = normalizePhone(rawPhone);
  const password = typeof body.password === "string" ? body.password : "";

  if (password.length < 8 || password.length > 72) {
    return reply(400, { error: "Ny tenimiafina dia tokony ho 8–72 tarehintsoratra." });
  }

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  if (action === "signup") {
    if (!normalizedPhone) {
      return reply(400, { error: "Ampidiro laharana finday Malagasy manan-kery, ohatra 034 00 000 00." });
    }
    const memberCode = "MA-" + crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase();
    const syntheticEmail = crypto.randomUUID() + "@members.moraasa.invalid";
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: syntheticEmail,
      password,
      email_confirm: true,
      user_metadata: { full_name: rawPhone, phone: rawPhone, account_type: "member", member_code: memberCode },
    });
    if (createError || !created.user) {
      return reply(400, { error: createError?.message || "Tsy afaka namorona kaonty." });
    }

    const { error: mapError } = await admin.from("member_login_accounts").insert({
      user_id: created.user.id,
      full_name: rawPhone,
      normalized_name: normalizedPhone,
      member_code: memberCode,
    });
    if (mapError) {
      await admin.auth.admin.deleteUser(created.user.id);
      const duplicate = mapError.code === "23505";
      return reply(duplicate ? 409 : 500, {
        error: duplicate
          ? "Efa misy kaonty mampiasa io laharana finday io."
          : "Tsy voatahiry ny kaonty. Andramo indray.",
      });
    }
    return reply(201, { ok: true, message: "Voaforona ny kaonty. Midira amin’ny laharana finday sy tenimiafinao." });
  }

  if (action === "login") {
    // Phone number is the new login identifier. The fallback keeps older
    // accounts created with a full name able to sign in during transition.
    const legacyName = normalizedPhone ? "" : normalizeLegacyName(rawPhone);
    const lookupValue = normalizedPhone || legacyName;
    if (!lookupValue || lookupValue.length > 150) {
      return reply(400, { error: "Ampidiro ny laharana finday nampiasainao nisoratana." });
    }
    const { data: account, error: lookupError } = await admin
      .from("member_login_accounts")
      .select("user_id")
      .eq("normalized_name", lookupValue)
      .maybeSingle();
    if (lookupError || !account) return reply(401, { error: "Diso ny laharana finday na ny tenimiafina." });

    const { data: authUser, error: userError } = await admin.auth.admin.getUserById(account.user_id);
    const email = authUser.user?.email;
    if (userError || !email) return reply(401, { error: "Tsy hita ny kaonty. Mifandraisa amin’ny fitantanana." });

    const publicClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: signedIn, error: signInError } = await publicClient.auth.signInWithPassword({ email, password });
    if (signInError || !signedIn.session) return reply(401, { error: "Diso ny laharana finday na ny tenimiafina." });
    return reply(200, { session: signedIn.session });
  }

  return reply(400, { error: "Action tsy fantatra." });
});
