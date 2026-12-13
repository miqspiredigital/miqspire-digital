export interface PortfolioProject {
  id: string;
  title: string;
  slug?: string | null;
  category: string;
  client_name?: string | null;
  summary: string;
  case_study?: string | null;
  deliverables: string[];
  tech_stack: string[];
  cover_image_url?: string | null;
  live_url?: string | null;
  is_featured?: boolean;
  is_published?: boolean;
  sort_order?: number;
}

export interface PortfolioPageReview {
  id: string;
  client_name: string;
  role_or_org?: string;
  rating: number;
  comment: string;
}

export interface PortfolioPageContent {
  hero: {
    heading: string;
    subheading: string;
    description: string;
    image_url: string;
    image_alt: string;
    primary_cta_label: string;
    primary_cta_href: string;
    secondary_cta_label: string;
    secondary_cta_href: string;
  };
  showcase: {
    heading: string;
    subheading: string;
    empty_message: string;
  };
  case_studies: {
    heading: string;
    subheading: string;
    cta_label: string;
    cta_href: string;
  };
  reviews: {
    heading: string;
    subheading: string;
    cta_label: string;
    cta_href: string;
    fallback_reviews: PortfolioPageReview[];
  };
}

export const DEMO_PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: "demo-prj-1",
    title: "MIQSPIRE Digital Platform",
    slug: "miqspire-digital-platform",
    category: "Web & Full-Stack",
    client_name: "MIQSPIRE DIGITAL",
    summary:
      "Full-stack web platform with dynamic pricing tiers, interactive FAQ guidance, and role-based admin CMS controls.",
    case_study:
      "Built to unify service discovery, course admissions, and live content management under a single responsive architecture with strict admin role separation and light/dark theme support.",
    deliverables: [
      "Next.js & TypeScript Frontend",
      "Supabase Auth & RLS CMS",
      "Dynamic Tier & Budget Flows",
    ],
    tech_stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase"],
    is_featured: true,
    is_published: true,
    sort_order: 1,
  },
  {
    id: "demo-prj-2",
    title: "Arts Festival Live Results & Team Portal",
    slug: "arts-festival-live-results-portal",
    category: "Web Apps",
    client_name: "Event Organizing Committee",
    summary:
      "Event portal managing competing teams, program schedules, and fast live results publishing across participants.",
    case_study:
      "Designed for rapid updates during multi-day events so organizers and team leads can check standings and results smoothly on mobile and desktop.",
    deliverables: [
      "Team & Program Directory",
      "Live Standings & Results View",
      "Mobile-First UI",
    ],
    tech_stack: ["Next.js", "React", "Tailwind CSS"],
    is_featured: true,
    is_published: true,
    sort_order: 2,
  },
  {
    id: "demo-prj-3",
    title: "Brand Identity, Posters & Campaign Kit",
    slug: "brand-identity-posters-campaign-kit",
    category: "Design & Media",
    client_name: "Independent Brands & Creators",
    summary:
      "Cohesive visual identity systems, promotional banners, event creatives, and clean editorial layouts.",
    case_study:
      "Focused on strong typographic hierarchy, clear visual contrast, and reusable templates tailored for social announcements, print posters, and digital launches.",
    deliverables: [
      "Visual Direction & Palette",
      "Promotional & Event Graphics",
      "Print & Digital Assets",
    ],
    tech_stack: ["UI/UX", "Graphic Design", "Campaign Assets"],
    is_featured: false,
    is_published: true,
    sort_order: 3,
  },
];

export const DEFAULT_PORTFOLIO_PAGE_CONTENT: PortfolioPageContent = {
  hero: {
    heading: "Projects Built for Clarity, Speed & Growth",
    subheading:
      "Explore web platforms, custom tools, digital design systems, and practical builds crafted by MIQSPIRE DIGITAL.",
    description:
      "Every build is structured around clear workflows, maintainable code, and measurable value for businesses, institutions, and learners.",
    image_url:
      "/portfolio.jpg",
    image_alt:
      "MIQSPIRE DIGITAL portfolio showcase preview",
      primary_cta_label: "Explore Services",
    primary_cta_href: "/services",
    secondary_cta_label: "Start a Project",
    secondary_cta_href: "/contact",
  },
  showcase: {
    heading: "Projects Showcase",
    subheading:
      "Filter by category or click any project to inspect deliverables, tech stack, and build notes.",
    empty_message: "No projects match this filter yet.",
  },
  case_studies: {
    heading: "Featured Case Studies",
    subheading:
      "A closer look at how requirements, architecture, and delivery come together on key builds.",
    cta_label: "Request a Similar Build",
    cta_href: "/contact",
  },
  reviews: {
    heading: "Client & Collaborator Feedback",
    subheading:
      "Real feedback from teams and clients who worked with MIQSPIRE DIGITAL.",
    cta_label: "Share Your Feedback",
    cta_href: "/contact#review",
    fallback_reviews: [
      {
        id: "p-rev-1",
        client_name: "Faisal K.",
        role_or_org: "Event & Community Coordinator",
        rating: 5,
        comment:
          "Clear communication, fast turnaround, and a clean interface that worked reliably even on mobile during peak hours.",
      },
      {
        id: "p-rev-2",
        client_name: "Nihala R.",
        role_or_org: "Small Business Founder",
        rating: 5,
        comment:
          "Turned rough ideas into a structured, easy-to-manage web presence with zero unnecessary complexity.",
      },
    ],
  },
};