export interface ObjectiveItem {
  id: string;
  title: string;
  description: string;
}

export interface MilestoneItem {
  id: string;
  period: string;
  title: string;
  description: string;
}

export interface AboutPageContent {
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
  identity_and_story: {
    heading: string;
    brand_name: string;
    brand_origin: string;
    story_paragraphs: string[];
  };
  mission_vision: {
    heading: string;
    subheading: string;
    mission_title: string;
    mission_text: string;
    vision_title: string;
    vision_text: string;
  };
  objectives: {
    heading: string;
    subheading: string;
    items: ObjectiveItem[];
  };
  founder: {
    heading: string;
    role_badge: string;
    name: string;
    location_note: string;
    bio_paragraphs: string[];
    highlights: string[];
  };
  milestones: {
    heading: string;
    subheading: string;
    items: MilestoneItem[];
  };
}

export const DEFAULT_ABOUT_PAGE_CONTENT: AboutPageContent = {
  hero: {
    heading: "Purpose-Built Digital Craft & Practical Learning",
    subheading:
      "Founded to help individuals, businesses, and institutions build reliable software, clear brand visuals, and real technical capability.",
    description:
      "We combine disciplined engineering, thoughtful UI/UX and graphic design, and structured teaching so every build and program delivers lasting utility.",
    image_url: "/about.jpg",
    image_alt: "MIQSPIRE DIGITAL overview",
    primary_cta_label: "Explore Services",
    primary_cta_href: "/services",
    secondary_cta_label: "View Portfolio",
    secondary_cta_href: "/portfolio",
  },
  identity_and_story: {
    heading: "Brand Name & Our Story",
    brand_name: "MIQSPIRE DIGITAL (miqspire.in)",
    brand_origin:
      "Rooted in Kerala— Serving clients across global digital platforms.",
    story_paragraphs: [
      "MIQSPIRE DIGITAL began with a straightforward conviction: modern digital tools, clean web interfaces, and strong visual communication should feel clear, accessible, and dependable rather than overly complicated.",
      "What started as hands-on problem solving, design work, and structured knowledge-sharing evolved into a dual-focus digital services studio and academy—bringing together web and app development, UI/UX, branding, video editing, technical support, and practical courses.",
    ],
  },
  mission_vision: {
    heading: "Mission & Vision",
    subheading:
      "Clear guiding principles that shape how we design systems, teach concepts, and partner with clients.",
    mission_title: "Our Mission",
    mission_text:
      "Deliver clean, dependable digital solutions and structured skill training that solve real problems, respect budgets, and empower people to build with confidence.",
    vision_title: "Our Vision",
    vision_text:
      "Grow into a trusted, practical digital and learning hub recognized for clarity of execution, honest craftsmanship, and measurable real-world impact.",
  },
  objectives: {
    heading: "Core Objectives",
    subheading:
      "Concrete goals we hold ourselves to across every project, interface, and learning track.",
    items: [
      {
        id: "obj-1",
        title: "Clarity Over Complexity",
        description:
          "Design intuitive user journeys, structured layouts, and straightforward workflows that people can use immediately.",
      },
      {
        id: "obj-2",
        title: "Reliable Engineering & CMS Control",
        description:
          "Build responsive, maintainable web and app experiences with clear data structures and role-protected content management.",
      },
      {
        id: "obj-3",
        title: "Accessible Tiered & Custom Value",
        description:
          "Offer transparent service tiers alongside tailored scopes so projects match real budgets without hidden friction.",
      },
      {
        id: "obj-4",
        title: "Structured, Applied Skill Growth",
        description:
          "Break complex subjects into organized, step-by-step lessons focused on practical execution rather than rote memorization.",
      },
    ],
  },
  founder: {
    heading: "About the Founder",
    role_badge: "Founder, Builder & Educator",
    name: "Miqdad Jifri",
    location_note: "Malappuram, Kerala • Educator & Founder at MIQSPIRE DIGITAL",
    bio_paragraphs: [
      "Miqdad Jifri leads MIQSPIRE DIGITAL with a blend of software development, interface and visual design, and classroom/academic teaching experience.",
      "Known for breaking dense ideas into structured, easy-to-follow points, he approaches both software engineering and education with patience, precision, and a hands-on builder mindset.",
    ],
    highlights: [
      "Full-stack web & app development (Next.js, TypeScript, Tailwind CSS, Supabase)",
      "UI/UX design, brand identity, posters, banners & video editing",
      "Educator background focused on structured, clear explanations",
      "Hands-on execution across custom tools, live portals & digital courses",
    ],
  },
  milestones: {
    heading: "Key Milestones",
    subheading:
      "Notable steps in shaping the studio, platform architecture, and learning offerings.",
    items: [
      {
        id: "ms-1",
        period: "Foundation",
        title: "Establishing MIQSPIRE DIGITAL",
        description:
          "Launched miqspire.in as a unified hub for digital services, creative media, technical assistance, and skill development.",
      },
      {
        id: "ms-2",
        period: "Platform & CMS",
        title: "Full-Stack Web & Admin Architecture",
        description:
          "Built out public service, portfolio, and process experiences paired with Supabase-backed admin controls and light/dark theming.",
      },
      {
        id: "ms-3",
        period: "Community & Events",
        title: "Live Event & Multi-Team Digital Support",
        description:
          "Delivered fast, mobile-friendly web experiences and announcements for multi-team events and community initiatives.",
      },
      {
        id: "ms-4",
        period: "Academy Expansion",
        title: "Structured Courses & Practical Training",
        description:
          "Expanded structured learning tracks—including beginner-to-advanced accounting—designed for clear progression.",
      },
    ],
  },
};