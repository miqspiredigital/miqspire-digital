import { createClient } from "@/utils/supabase/server";
import { DEMO_HERO, DEMO_PROJECTS, DEMO_SERVICES } from "@/data/demoContent";
import HomeSections from "@/components/home/HomeSections";

export default async function HomePage() {
  let heroContent = DEMO_HERO;
  let services = DEMO_SERVICES;
  let projects = DEMO_PROJECTS;

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    try {
      const supabase = await createClient();
      const [{ data: heroRow }, { data: servicesData }, { data: projectsData }] =
        await Promise.all([
          supabase
            .from("agency_site_content")
            .select("content")
            .eq("section_key", "home_hero")
            .maybeSingle(),
          supabase
            .from("agency_services")
            .select("*")
            .eq("is_active", true)
            .order("sort_order", { ascending: true }),
          supabase
            .from("agency_projects")
            .select("*")
            .eq("is_featured", true)
            .order("sort_order", { ascending: true })
            .limit(4),
        ]);

      if (heroRow?.content) heroContent = { ...DEMO_HERO, ...heroRow.content };
      if (servicesData && servicesData.length > 0) services = servicesData;
      if (projectsData && projectsData.length > 0) projects = projectsData;
    } catch {
      // Fallback to demo data when database is unreachable or unseeded
    }
  }

  return (
    <HomeSections
      heroContent={heroContent}
      services={services}
      projects={projects}
    />
  );
}