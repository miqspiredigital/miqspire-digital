import { AgencyService, ServiceTier } from "@/types/agency";

export interface ServicesPageReview {
  id: string;
  client_name: string;
  role_or_org: string;
  rating: number;
  comment: string;
}

export interface ServicesPageContent {
  hero: {
    heading: string;
    subheading: string;
    description: string;
    image_url: string;
    image_alt: string;
  };
  catalog: {
    heading: string;
    subheading: string;
    select_prompt: string;
  };
  default_detail: {
    badge: string;
    title: string;
    description: string;
    highlights: string[];
    cta_label: string;
    cta_href: string;
  };
  selected_detail: {
    tier_badge_prefix: string;
    select_tier_label: string;
    budget_label: string;
    matched_tier_prefix: string;
    surplus_suffix: string;
    custom_budget_heading: string;
    custom_budget_description: string;
    custom_budget_cta_label: string;
    custom_budget_cta_href: string;
  };
  quality: {
    heading: string;
    subheading: string;
    badges: string[];
    reviews_count: number;
    view_more_label: string;
    view_more_href: string;
    publish_review_label: string;
    publish_review_href: string;
    fallback_reviews: ServicesPageReview[];
  };
}

export const DEFAULT_SERVICES_PAGE_CONTENT: ServicesPageContent = {
  hero: {
    heading: "Services & Skill Programs Built Around Clarity",
    subheading:
      "UI/UX design, web & app development, branding, video editing, technical support, and structured digital services.",
    description:
      "Click any service card below to jump straight to its 5-tier breakdown, test custom budgets on the interactive slider, or request a tailored scope and service track with a guaranteed 24-hour admin response.",
    image_url: "/services.jpe",
    image_alt: "MIQSPIRE Digital Services Overview",
  },
  catalog: {
    heading: "Our Services",
    subheading:
      "Select a service card to inspect full deliverables, compare all 5 tiers, and calculate your budget fit below.",
    select_prompt: "Click to view details & 5 tiers",
  },
  default_detail: {
    badge: "Custom Services & Tailored Tracks",
    title: "Custom Services & Bespoke Training Inquiry",
    description:
      "Looking for a focused skill cohort, practical accounting or tech training, or a custom curriculum tailored to your team or institution? Select any service card above for its 5-tier pricing—or reach out directly for a custom service plan.",
    highlights: [
      "Beginner-friendly to practical execution tracks",
      "Individual learner, creator, or institutional cohorts",
      "Direct mentor feedback and structured deliverables",
    ],
    cta_label: "Inquire About Custom Services",
    cta_href: "/contact",
  },
  selected_detail: {
    tier_badge_prefix: "Tier",
    select_tier_label: "Select Tier",
    budget_label: "Your Budget",
    matched_tier_prefix: "Matched Tier:",
    surplus_suffix: "Surplus Value Boost Unlocked!",
    custom_budget_heading: "Need a Different Budget or Custom Scope?",
    custom_budget_description:
      "Every service has 5 structured tiers, plus our Floor-Tier + Surplus Value Boost promise. If your budget sits outside the slider range or needs a custom mix, message us directly.",
    custom_budget_cta_label: "Contact for Custom Budget",
    custom_budget_cta_href: "/contact",
  },
  quality: {
    heading: "Services Quality & Client Trust",
    subheading:
      "Consistent engineering standards, clear communication, and transparent value across every project and service.",
    badges: [
      "24-Hour Admin SLA",
      "Floor-Tier + Surplus Boost",
      "5-Tier Transparent Pricing",
      "Direct Builder Execution",
    ],
    reviews_count: 2,
    view_more_label: "View More Reviews",
    view_more_href: "/portfolio#reviews",
    publish_review_label: "Publish New Review",
    publish_review_href: "/contact#review",
    fallback_reviews: [
      {
        id: "rev-1",
        client_name: "Faisal Rahman",
        role_or_org: "Founder, Retail & Commerce",
        rating: 5,
        comment:
          "Clear tier breakdown from day one, smooth execution, and practical value beyond the baseline scope.",
      },
      {
        id: "rev-2",
        client_name: "Ananya Nair",
        role_or_org: "Academic & Program Coordinator",
        rating: 5,
        comment:
          "Responsive team with structured updates and clean delivery. Easy to plan milestones and timelines.",
      },
    ],
  },
};

export function getSortedServiceTiers(service?: AgencyService): ServiceTier[] {
  if (!service?.tiers?.length) return [];
  return [...service.tiers].sort((a, b) => a.tier_number - b.tier_number);
}