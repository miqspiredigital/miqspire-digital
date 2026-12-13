import { NextRequest, NextResponse } from "next/server";
import { createClient as createServerSupabase } from "@/utils/supabase/server";
import { createClient as createAdminSupabase } from "@supabase/supabase-js";

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createAdminSupabase(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function verifyAdmin() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.app_metadata?.role !== "admin") {
    return null;
  }
  return user;
}

export async function POST(req: NextRequest) {
  const adminUser = await verifyAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const service = getServiceClient();
  if (!service) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  const body = await req.json();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const mobile_number = String(body.mobile_number || "").trim();
  const company_name = String(body.company_name || "").trim();
  const designation = String(body.designation || "").trim();
  const password = String(body.password || "");

  if (!name || !email || !password || password.length < 6) {
    return NextResponse.json(
      { error: "Name, email, and a password (min 6 chars) are required." },
      { status: 400 }
    );
  }

  const { data: created, error: authError } =
    await service.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        name,
        mobile_number,
        company_name,
        designation,
      },
      app_metadata: {
        role: "client",
      },
    });

  if (authError || !created.user) {
    return NextResponse.json(
      { error: authError?.message || "Failed to create client account." },
      { status: 400 }
    );
  }

  const { data: profile, error: profileError } = await service
    .from("client_profiles")
    .upsert(
      {
        id: created.user.id,
        name,
        email,
        mobile_number,
        company_name,
        designation,
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 400 });
  }

  return NextResponse.json({ client: profile }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const adminUser = await verifyAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const service = getServiceClient();
  if (!service) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  const body = await req.json();
  const id = String(body.id || "").trim();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const mobile_number = String(body.mobile_number || "").trim();
  const company_name = String(body.company_name || "").trim();
  const designation = String(body.designation || "").trim();

  if (!id || !name || !email) {
    return NextResponse.json(
      { error: "Client ID, name, and email are required." },
      { status: 400 }
    );
  }

  await service.auth.admin.updateUserById(id, {
    email,
    user_metadata: {
      name,
      mobile_number,
      company_name,
      designation,
    },
  });

  const { data: updated, error } = await service
    .from("client_profiles")
    .update({
      name,
      email,
      mobile_number,
      company_name,
      designation,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ client: updated });
}

export async function DELETE(req: NextRequest) {
  const adminUser = await verifyAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const service = getServiceClient();
  if (!service) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  const id = req.nextUrl.searchParams.get("id")?.trim() || "";
  if (!id) {
    return NextResponse.json({ error: "Client ID is required." }, { status: 400 });
  }

  const { error } = await service.auth.admin.deleteUser(id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}