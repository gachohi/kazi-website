
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function response(body: object, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return response({ error: "Method not allowed" }, 405);
  }

  try {
    const { username, password } = await req.json();

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      !/^[a-z0-9_]{3,30}$/.test(username.trim().toLowerCase()) ||
      !password
    ) {
      return response({ error: "Invalid username or password." }, 400);
    }

    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false },
    });

    // Find the account associated with the username.
    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("id")
      .eq("username", username.trim().toLowerCase())
      .maybeSingle();

    if (profileError || !profile) {
      return response({ error: "Invalid username or password." }, 401);
    }

    // Resolve the user's email internally.
    const { data: userResult, error: userError } =
      await admin.auth.admin.getUserById(profile.id);

    const email = userResult?.user?.email;

    if (userError || !email) {
      return response({ error: "Invalid username or password." }, 401);
    }

    // Authenticate with the user's actual password.
    const auth = createClient(url, anonKey, {
      auth: { persistSession: false },
    });

    const { data, error } = await auth.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session) {
      return response({ error: "Invalid username or password." }, 401);
    }

    return response({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      token_type: data.session.token_type,
      expires_in: data.session.expires_in,
    });

  } catch {
    return response({ error: "Invalid username or password." }, 400);
  }
});
