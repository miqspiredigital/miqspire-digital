import { HeroContent } from "@/types/agency";

export interface AccessModeItem {
  title: string;
  description: string;
  icon_name: "HatGlasses" | "User" | "Building2" | "ShieldCheck" | "Globe";
}

export interface HomeSectionsContent {
  hero: HeroContent & {
    primary_cta_href: string;
    secondary_cta_href: string;
    hero_image_alt: string;
  };
  capabilities: {
    heading: string;
    subheading: string;
    service_cta_label: string;
    custom_card_title: string;
    custom_card_description: string;
    custom_card_cta_label: string;
    custom_card_cta_href: string;
  };
  budget_model: {
    heading: string;
    subheading: string;
    budget_label: string;
    matched_tier_prefix: string;
    surplus_suffix: string;
    slider_step: number;
  };
  floor_tier_promise: {
    heading: string;
    left_card_title: string;
    left_card_description: string;
    right_card_title: string;
    right_card_description: string;
    right_card_cta_label: string;
    right_card_cta_href: string;
  };
  featured_projects: {
    heading: string;
    subheading: string;
    cta_label: string;
    cta_href: string;
    max_items: number;
  };
  client_access: {
    heading: string;
    cta_label: string;
    cta_href: string;
    modes: AccessModeItem[];
  };
  admin_sla: {
    heading: string;
    description: string;
    whatsapp_label: string;
    whatsapp_url: string;
    chat_label: string;
    chat_authenticated_href: string;
    chat_unauthenticated_href: string;
  };
}

export const DEFAULT_HOME_SECTIONS_CONTENT: HomeSectionsContent = {
  hero: {
    headline: "Engineering High-Precision Digital Systems Within Your Budget",
    subheadline:
      "Transparent 5-tier pricing, guaranteed surplus value boosts, and direct developer execution for startups, creators, and institutions.",
    primary_cta: "Explore Services",
    primary_cta_href: "/services",
    secondary_cta: "Client Portal",
    secondary_cta_href: "/auth",
    hero_image_url: "/hero-workflow.png",
    hero_image_alt: "MIQSPIRE Digital Engineering Workflow",
    badges: [
      "Transparent 5-Tier Pricing",
      "Floor-Tier + Surplus Boost",
      "24-Hour Admin SLA",
      "Direct Engineering Execution",
    ],
  },
  capabilities: {
    heading: "Features & Capabilities",
    subheading:
      "Every service is engineered for clarity, measurable business outcomes, and flexible scaling. Choose a core capability below or combine multiple disciplines into a custom-fit bundle.",
    service_cta_label: "Select Service",
    custom_card_title: "Custom Scope or Multi-Service Bundle",
    custom_card_description:
      "Have a tight micro-budget below Tier 1 or need a combined brand, website, and launch system? Submit your ceiling for a custom-engineered fit.",
    custom_card_cta_label: "Request Custom Scope (24h SLA)",
    custom_card_cta_href: "/contact",
  },
  budget_model: {
    heading: "How Our 5-Tier Budget Model Works",
    subheading:
      "Select a service below and adjust the budget slider to instantly preview your matched tier and automatic surplus boost.",
    budget_label: "Your Estimated Budget",
    matched_tier_prefix: "Matched Tier:",
    surplus_suffix: "Surplus Value Boost Unlocked!",
    slider_step: 1000,
  },
  floor_tier_promise: {
    heading: "Our Floor-Tier + Surplus Value Boost Promise",
    left_card_title: "Between Two Tiers?",
    left_card_description:
      "If your budget falls between two tiers (for example, ₹40,000 on a service where Growth is ₹30,000 and Business Pro is ₹50,000), your project is placed under Growth and you automatically receive +₹10,000 in Surplus Value Boost (extra pages, revisions, or priority features).",
    right_card_title: "Below Starter or Custom Scope?",
    right_card_description:
      "Submit your budget anyway—connect directly via WhatsApp or our Instant FAQ Chatbot, and our admin team reviews every request within 24 hours.",
    right_card_cta_label: "Make an Enquiry",
    right_card_cta_href: "/contact",
  },
  featured_projects: {
    heading: "Featured Projects",
    subheading:
      "Selected enterprise and commercial deployments engineered by our team.",
    cta_label: "View Full Portfolio",
    cta_href: "/portfolio",
    max_items: 4,
  },
  client_access: {
    heading: "Client Access & Support",
    cta_label: "Join",
    cta_href: "/auth",
    modes: [
      {
        title: "Guest Enquiry",
        description:
          "Submit a quick project brief or custom budget estimate without creating an account. Receive a tailored admin response within 24 hours.",
        icon_name: "HatGlasses",
      },
      {
        title: "Individual Client",
        description:
          "For founders, creators, and solo professionals. Track project milestones, chat directly with the admin, and manage invoices in one portal.",
        icon_name: "User",
      },
      {
        title: "Institutional Client",
        description:
          "Designed for companies, schools, and organizations needing multi-service retainers, priority SLA support, and structured documentation.",
        icon_name: "Building2",
      },
    ],
  },
  admin_sla: {
    heading: "24 - Hour Admin Response SLA",
    description:
      "Have a project brief, budget question, or custom requirement? Connect instantly via WhatsApp or open a direct real-time conversation with our admin team—guaranteed response within 24 hours.",
    whatsapp_label: "Chat on WhatsApp",
    whatsapp_url: "https://wa.me/918137017304",
    chat_label: "Chat here",
    chat_authenticated_href: "/dashboard/chat",
    chat_unauthenticated_href: "/auth?redirect=/dashboard/chat",
  },
};