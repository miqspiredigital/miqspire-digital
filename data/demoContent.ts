import { AgencyProject, AgencyService, HeroContent } from "@/types/agency";

export const DEMO_HERO: HeroContent = {
  headline: "Precision Digital Engineering Built Around Your Exact Budget.",
  subheadline:
    "MIQSPIRE DIGITAL transforms ideas into scalable web platforms, mobile apps, brand systems, and growth engines—structured through transparent 5-tier pricing, automatic surplus value boosts, and a 24-hour admin response guarantee.",
  hero_image_url:
    "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1200&q=80",
  primary_cta: "Explore Services",
  secondary_cta: "Join Us",
  badges: [
    "Registered under Ministry of MSME, Govt. of India",
    "50+ Clients Served",
    "500+ Projects Completed",
    "7+ Years of Experience",
    "Timely Completion",
    "24 Hours Guaranteed Response",
  ],
};

export const DEMO_SERVICES: AgencyService[] = [
  {
    id: "srv-1",
    title: "Web Engineering & SaaS",
    slug: "web-engineering",
    icon_name: "Globe",
    short_description:
      "High-speed Next.js web applications, custom portals, e-commerce platforms, and full-stack Supabase architectures.",
    starting_price_label: "₹15,000 – ₹1,20,000+",
    tiers: [
      { tier_number: 1, name: "Starter", price: 15000, deliverables: ["Up to 5 Pages", "Responsive UI", "Basic SEO & Contact Form"] },
      { tier_number: 2, name: "Growth", price: 30000, deliverables: ["Up to 12 Pages", "CMS / Admin Panel", "Speed Optimization"] },
      { tier_number: 3, name: "Business Pro", price: 50000, deliverables: ["Custom Web App", "Auth & Database", "Payment Integration"] },
      { tier_number: 4, name: "Scale", price: 85000, deliverables: ["Multi-Role Portal", "Realtime Features", "API Integrations"] },
      { tier_number: 5, name: "Enterprise Partner", price: 120000, deliverables: ["Full SaaS Architecture", "Dedicated SLA", "Priority Support"] },
    ],
  },
  {
    id: "srv-2",
    title: "UI/UX & Brand Identity",
    slug: "ui-ux-branding",
    icon_name: "Palette",
    short_description:
      "User-centric product interfaces, Figma design systems, logos, brand guidelines, and high-converting visual assets.",
    starting_price_label: "₹8,000 – ₹75,000+",
    tiers: [
      { tier_number: 1, name: "Starter", price: 8000, deliverables: ["Logo Suite", "Color & Typography", "3 Social Templates"] },
      { tier_number: 2, name: "Growth", price: 18000, deliverables: ["Complete Brand Book", "5-Screen UI Prototype", "Source Files"] },
      { tier_number: 3, name: "Business Pro", price: 32000, deliverables: ["Full Web/App UI/UX", "Interactive Prototype", "Design System"] },
      { tier_number: 4, name: "Scale", price: 50000, deliverables: ["Multi-Platform UI", "User Testing Flows", "Motion Guidelines"] },
      { tier_number: 5, name: "Enterprise Partner", price: 75000, deliverables: ["End-to-End Product Design", "Ongoing Design Retainer", "Priority Delivery"] },
    ],
  },
  {
    id: "srv-3",
    title: "Mobile App Development",
    slug: "mobile-apps",
    icon_name: "Smartphone",
    short_description:
      "Cross-platform Android and iOS applications engineered with Flutter and native integrations for seamless performance.",
    starting_price_label: "₹25,000 – ₹1,50,000+",
    tiers: [
      { tier_number: 1, name: "Starter", price: 25000, deliverables: ["MVP App (Up to 5 Screens)", "Android Build", "Basic Backend"] },
      { tier_number: 2, name: "Growth", price: 45000, deliverables: ["Android + iOS", "User Auth & Profiles", "Push Notifications"] },
      { tier_number: 3, name: "Business Pro", price: 75000, deliverables: ["Custom API & Admin", "In-App Payments", "Store Deployment"] },
      { tier_number: 4, name: "Scale", price: 110000, deliverables: ["Offline Sync & Realtime", "Analytics Suite", "Role Permissions"] },
      { tier_number: 5, name: "Enterprise Partner", price: 150000, deliverables: ["Full Native/Flutter Ecosystem", "99.9% SLA", "Dedicated Team"] },
    ],
  },
  {
    id: "srv-4",
    title: "Digital Growth & Marketing",
    slug: "digital-marketing",
    icon_name: "TrendingUp",
    short_description:
      "Data-driven SEO, performance ad campaigns, funnel optimization, and multilingual outreach across 5 languages.",
    starting_price_label: "₹10,000 – ₹80,000+",
    tiers: [
      { tier_number: 1, name: "Starter", price: 10000, deliverables: ["Technical SEO Audit", "On-Page Optimization", "Monthly Report"] },
      { tier_number: 2, name: "Growth", price: 22000, deliverables: ["SEO + Social Strategy", "2 Ad Campaigns", "Conversion Tracking"] },
      { tier_number: 3, name: "Business Pro", price: 40000, deliverables: ["Full Funnel Management", "Multilingual Ad Copy", "A/B Testing"] },
      { tier_number: 4, name: "Scale", price: 60000, deliverables: ["Omnichannel Scaling", "CRM Automation", "Weekly Strategy Calls"] },
      { tier_number: 5, name: "Enterprise Partner", price: 80000, deliverables: ["Dedicated Growth Pod", "Custom Attribution", "24/7 Campaign Monitoring"] },
    ],
  },
  {
    id: "srv-5",
    title: "Content & Multilingual Localization",
    slug: "content-localization",
    icon_name: "Languages",
    short_description:
      "Technical copywriting, video editing, and culturally accurate localization in English, Arabic, Malayalam, Urdu, and Hindi.",
    starting_price_label: "₹6,000 – ₹50,000+",
    tiers: [
      { tier_number: 1, name: "Starter", price: 6000, deliverables: ["Website Copy (5 Pages)", "1 Language", "2 Revision Rounds"] },
      { tier_number: 2, name: "Growth", price: 14000, deliverables: ["Copy + 4 Promo Videos", "Bilingual Adaptation", "SEO Keywords"] },
      { tier_number: 3, name: "Business Pro", price: 25000, deliverables: ["Full Brand Messaging", "3-Language Localization", "Motion Graphics"] },
      { tier_number: 4, name: "Scale", price: 38000, deliverables: ["5-Language Suite", "Product Explainer Videos", "Editorial Calendar"] },
      { tier_number: 5, name: "Enterprise Partner", price: 50000, deliverables: ["Dedicated Content Studio", "Unlimited Revisions", "Priority Turnaround"] },
    ],
  },
];

export const DEMO_PROJECTS: AgencyProject[] = [
  {
    id: "proj-1",
    project_name: "OmniCart B2B Supply Portal",
    enterprise_name: "Apex Retail Distributors",
    challenge: "Manual WhatsApp order processing caused frequent inventory mismatches across 140+ regional vendors.",
    solution: "Engineered a Next.js + Supabase B2B ordering portal with real-time stock sync and automated invoicing.",
    badge_text: "Verified B2B Deployment",
    is_featured: true,
  },
  {
    id: "proj-2",
    project_name: "MedConnect Patient & Clinic Suite",
    enterprise_name: "CarePlus Diagnostics",
    challenge: "Patients faced long phone queues for lab bookings and report retrieval across three branches.",
    solution: "Built a multi-branch booking system with encrypted report delivery and instant SMS/WhatsApp alerts.",
    badge_text: "Verified B2B Deployment",
    is_featured: true,
  },
  {
    id: "proj-3",
    project_name: "EduTrack Institutional ERP",
    enterprise_name: "Al-Hikma Academic Trust",
    challenge: "Fragmented attendance, fee tracking, and parent communication across multiple departments.",
    solution: "Deployed a role-based institutional dashboard streamlining administration and parent notifications.",
    badge_text: "Verified B2B Deployment",
    is_featured: true,
  },
  {
    id: "proj-4",
    project_name: "GulfEstate Multilingual Showcase",
    enterprise_name: "Horizon Properties",
    challenge: "Needed a fast, bilingual English-Arabic property showcase capable of capturing international investor leads.",
    solution: "Delivered an RTL-ready Next.js showcase with interactive floor plans and direct CRM lead routing.",
    badge_text: "Verified B2B Deployment",
    is_featured: true,
  },
];