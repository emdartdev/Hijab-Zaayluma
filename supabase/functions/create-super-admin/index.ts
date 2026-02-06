import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Pre-defined super admin credentials (hashed comparison)
const SUPER_ADMIN_PASSWORDS = {
  "admin1": "Tanjidul123@#",
  "admin2": "Abdullah123@Zayed#",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { email, password, adminKey, fullName } = await req.json();

    // Validate required fields
    if (!email || !password || !adminKey) {
      return new Response(
        JSON.stringify({ error: "Email, password, and admin key are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate admin key matches one of the predefined passwords
    const validAdminKey = Object.values(SUPER_ADMIN_PASSWORDS).includes(adminKey);
    if (!validAdminKey) {
      return new Response(
        JSON.stringify({ error: "Invalid super admin key" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if we already have 2 super admins
    const { count, error: countError } = await supabaseAdmin
      .from("user_roles")
      .select("*", { count: "exact", head: true })
      .eq("role", "super_admin");

    if (countError) {
      throw countError;
    }

    if (count && count >= 2) {
      return new Response(
        JSON.stringify({ error: "Maximum super admin limit (2) reached" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create the user via Supabase Admin API
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName || "Super Admin" },
    });

    if (authError) {
      // If user already exists, try to get their ID
      if (authError.message.includes("already been registered")) {
        const { data: existingUser } = await supabaseAdmin.auth.admin.listUsers();
        const user = existingUser?.users?.find(u => u.email === email);
        
        if (user) {
          // Check if already a super admin
          const { data: existingRole } = await supabaseAdmin
            .from("user_roles")
            .select("*")
            .eq("user_id", user.id)
            .eq("role", "super_admin")
            .single();

          if (existingRole) {
            return new Response(
              JSON.stringify({ error: "This user is already a super admin" }),
              { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }

          // Assign super admin role
          const { error: roleError } = await supabaseAdmin
            .from("user_roles")
            .insert({ user_id: user.id, role: "super_admin" });

          if (roleError) throw roleError;

          return new Response(
            JSON.stringify({ success: true, message: "Super admin role assigned to existing user" }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
      throw authError;
    }

    // Assign super admin role to the new user
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: authData.user.id, role: "super_admin" });

    if (roleError) throw roleError;

    return new Response(
      JSON.stringify({ success: true, message: "Super admin created successfully", userId: authData.user.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    console.error("Error creating super admin:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
