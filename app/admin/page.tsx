import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

function isAdminUser(
  user: {
    app_metadata?: Record<string, unknown>;
    user_metadata?: Record<string, unknown>;
  } | null,
  profileRole?: string | null
) {
  if (!user) return false;
  if (profileRole === "admin") return true;
  if (user.app_metadata?.role === "admin") return true;
  if (user.user_metadata?.role === "admin") return true;
  return false;
}

export default async function AdminIndexPage() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    redirect("/admin/login");
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/admin/login");
    }

    let profileRole: string | null = null;
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile && typeof profile.role === "string") {
      profileRole = profile.role;
    }

    if (!isAdminUser(user, profileRole)) {
      redirect("/admin/login?error=unauthorized");
    }

    redirect("/admin/dashboard");
  } catch {
    redirect("/admin/login");
  }
}