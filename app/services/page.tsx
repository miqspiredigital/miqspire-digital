import { createClient } from "@/utils/supabase/server";
import { DEMO_SERVICES } from "@/data/demoContent";
import {
  DEFAULT_SERVICES_PAGE_CONTENT,
  ServicesPageContent,
  ServicesPageReview,
} from "@/types/services-page";
import ServicesView from "@/components/services/ServicesView";

export default async function ServicesPage() {
  let services = DEMO_SERVICES;
  let pageContent: ServicesPageContent = DEFAULT_SERVICES_PAGE_CONTENT;
  let reviews: ServicesPageReview[] = [];

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    try {
      const supabase = await createClient();

      const [{ data: siteRow }, { data: servicesData }, { data: reviewsData }] =
        await Promise.all([
          supabase
            .from("site_content")
            .select("home_sections")
            .eq("id", "services_page")
            .maybeSingle(),
          supabase
            .from("agency_services")
            .select("*")
            .eq("is_active", true)
            .order("sort_order", { ascending: true }),
          supabase
            .from("agency_reviews")
            .select("id, client_name, role_or_org, rating, comment")
            .order("created_at", { ascending: false })
            .limit(4),
        ]);

      if (siteRow?.home_sections && typeof siteRow.home_sections === "object") {
        const stored = siteRow.home_sections as Partial<ServicesPageContent>;
        pageContent = {
          hero: {
            ...DEFAULT_SERVICES_PAGE_CONTENT.hero,
            ...(stored.hero || {}),
          },
          catalog: {
            ...DEFAULT_SERVICES_PAGE_CONTENT.catalog,
            ...(stored.catalog || {}),
          },
          default_detail: {
            ...DEFAULT_SERVICES_PAGE_CONTENT.default_detail,
            ...(stored.default_detail || {}),
          },
          selected_detail: {
            ...DEFAULT_SERVICES_PAGE_CONTENT.selected_detail,
            ...(stored.selected_detail || {}),
          },
          quality: {
            ...DEFAULT_SERVICES_PAGE_CONTENT.quality,
            ...(stored.quality || {}),
          },
        };
      }

      if (servicesData && servicesData.length > 0) {
        services = servicesData;
      }

      if (reviewsData && reviewsData.length > 0) {
        reviews = reviewsData;
      }
    } catch {
      // Fallback to defaults and demo services when unseeded or offline
    }
  }

  return (
    <ServicesView
      services={services}
      pageContent={pageContent}
      reviews={reviews}
    />
  );
}