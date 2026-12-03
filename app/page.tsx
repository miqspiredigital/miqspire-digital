import { createClient } from "@/utils/supabase/server";
import { DEMO_HERO, DEMO_PROJECTS, DEMO_SERVICES } from "@/data/demoContent";
import {
  DEFAULT_HOME_SECTIONS_CONTENT,
  HomeSectionsContent,
} from "@/types/home-content";
import HomeSections from "@/components/home/HomeSections";

export default async function HomePage() {
  let heroContent = DEMO_HERO;
  let services = DEMO_SERVICES;
  let projects = DEMO_PROJECTS;
  let sectionsContent: HomeSectionsContent = DEFAULT_HOME_SECTIONS_CONTENT;

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    try {
      const supabase = await createClient();
      const [
        { data: siteRow },
        { data: servicesData },
        { data: projectsData },
      ] = await Promise.all([
        supabase
          .from("site_content")
          .select("hero_content, home_sections")
          .eq("id", "home")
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

      const storedSections =
        siteRow?.home_sections && typeof siteRow.home_sections === "object"
          ? (siteRow.home_sections as Partial<HomeSectionsContent>)
          : undefined;

      const storedHero =
        siteRow?.hero_content && typeof siteRow.hero_content === "object"
          ? (siteRow.hero_content as Partial<typeof DEMO_HERO>)
          : undefined;

      if (storedHero || storedSections?.hero) {
        heroContent = {
          ...DEMO_HERO,
          ...(storedHero || {}),
          ...(storedSections?.hero || {}),
        };
      }

      sectionsContent = {
        hero: {
          ...DEFAULT_HOME_SECTIONS_CONTENT.hero,
          ...heroContent,
          ...(storedSections?.hero || {}),
        },
        capabilities: {
          ...DEFAULT_HOME_SECTIONS_CONTENT.capabilities,
          ...(storedSections?.capabilities || {}),
        },
        budget_model: {
          ...DEFAULT_HOME_SECTIONS_CONTENT.budget_model,
          ...(storedSections?.budget_model || {}),
        },
        floor_tier_promise: {
          ...DEFAULT_HOME_SECTIONS_CONTENT.floor_tier_promise,
          ...(storedSections?.floor_tier_promise || {}),
        },
        featured_projects: {
          ...DEFAULT_HOME_SECTIONS_CONTENT.featured_projects,
          ...(storedSections?.featured_projects || {}),
        },
        client_access: {
          ...DEFAULT_HOME_SECTIONS_CONTENT.client_access,
          ...(storedSections?.client_access || {}),
          modes: Array.isArray(storedSections?.client_access?.modes)
            ? storedSections.client_access.modes
            : DEFAULT_HOME_SECTIONS_CONTENT.client_access.modes,
        },
        admin_sla: {
          ...DEFAULT_HOME_SECTIONS_CONTENT.admin_sla,
          ...(storedSections?.admin_sla || {}),
        },
      };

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
      sectionsContent={sectionsContent}
    />
  );
}