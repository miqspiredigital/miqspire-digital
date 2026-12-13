export interface ProcessStep {
  id: string;
  step_number: string;
  title: string;
  duration: string;
  summary: string;
  details: string[];
}

export interface EngagementTrack {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  points: string[];
  cta_label: string;
  cta_href: string;
}

export interface ProcessFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface HowItWorksPageContent {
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
  workflow: {
    heading: string;
    subheading: string;
    steps: ProcessStep[];
  };
  tracks: {
    heading: string;
    subheading: string;
    items: EngagementTrack[];
  };
  faq: {
    heading: string;
    subheading: string;
    items: ProcessFaqItem[];
  };
}

export const DEFAULT_HOW_IT_WORKS_CONTENT: HowItWorksPageContent = {
  hero: {
    heading: "How We Turn Ideas Into Working Systems & Skills",
    subheading:
      "A clear, step-by-step workflow for agency builds, custom budgets, and structured services support at MIQSPIRE DIGITAL.",
    description:
      "No guesswork or vague timelines. Every project and learning track follows defined milestones, clear scope checkpoints, and direct communication.",
    image_url: "",
    image_alt: "MIQSPIRE DIGITAL step-by-step workflow overview",
    primary_cta_label: "Browse Services",
    primary_cta_href: "/services",
    secondary_cta_label: "Get in Touch",
    secondary_cta_href: "/contact",
  },
  workflow: {
    heading: "Step-by-Step Workflow",
    subheading:
      "Jump to any stage on the left dock or follow each phase from initial scope to launch.",
    steps: [
      {
        id: "step-1",
        step_number: "01",
        title: "Discovery & Scope Alignment",
        duration: "Day 1",
        summary:
          "We clarify your goals, target audience, deliverables, and budget range before writing code or starting lessons.",
        details: [
          "Review requirements, reference examples, and timeline expectations",
          "Match scope to a structured tier or custom budget plan",
          "Confirm deliverables, revision rounds, and communication channel",
        ],
      },
      {
        id: "step-2",
        step_number: "02",
        title: "Architecture & Blueprint",
        duration: "Days 2–3",
        summary:
          "We map out user flows, page layouts, or data structure so everyone sees the exact plan.",
        details: [
          "Define UI structure, responsive light/dark states, and core features",
          "Outline database schema, auth/role rules, or training modules",
          "Get sign-off on the blueprint prior to full build-out",
        ],
      },
      {
        id: "step-3",
        step_number: "03",
        title: "Iterative Build & Review",
        duration: "Core Sprint",
        summary:
          "We build in focused increments and share progress checkpoints so feedback happens early and smoothly.",
        details: [
          "Implement clean, maintainable components and backend logic",
          "Test across mobile and desktop viewports and edge cases",
          "Apply structured feedback and polish rough edges",
        ],
      },
      {
        id: "step-4",
        step_number: "04",
        title: "Launch, Handoff & Support",
        duration: "Final & Ongoing",
        summary:
          "We deploy your project or complete your training track with clear documentation, handoff notes, and follow-up support.",
        details: [
          "Verify live deployment, environment config, and core flows",
          "Walk through admin controls, workflows, or next learning steps",
          "Stay available for post-launch fixes, upgrades, and guidance",
        ],
      },
    ],
  },
  tracks: {
    heading: "Agency Builds",
    subheading:
      "Hiring MIQSPIRE DIGITAL to build, the path is structured from day one.",
    items: [
      {
        id: "track-agency",
        badge: "Client Delivery",
        title: "Digital & Software Services",
        subtitle: "Web apps, UI/UX, branding, video editing & technical assistance",
        description:
          "Choose from transparent service tiers or request a custom scope tailored to your business or organization.",
        points: [
          "Clear tier pricing and estimated delivery windows",
          "Responsive interfaces designed for light and dark modes",
          "Practical handoff with admin/content controls where needed",
        ],
        cta_label: "Explore Services & Tiers",
        cta_href: "/services",
      },
    ],
  },
  faq: {
    heading: "Process Questions",
    subheading:
      "Quick answers on timelines, custom scopes, and how to get started.",
    items: [
      {
        id: "faq-1",
        question: "What if my project needs something outside the standard tiers?",
        answer:
          "You can use the custom budget / inquiry option on the services or contact page. We scope custom features, integrations, or structured service tracks and send a clear plan before starting.",
      },
      {
        id: "faq-2",
        question: "How do updates work during a build?",
        answer:
          "Work is broken into clear milestones so you can review progress, share feedback early, and avoid last-minute surprises at launch.",
      },
      {
        id: "faq-3",
        question: "Can I see past work before starting?",
        answer:
          "Yes—head over to the Portfolio page to browse projects, categories, tech stacks, deliverables, and case study notes.",
      },
    ],
  },
};