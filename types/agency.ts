export interface ServiceTier {
  tier_number: number;
  name: string;
  price: number;
  delivery_days?: number | null;
  deliverables: string[];
}

export interface AgencyService {
  id: string;
  title: string;
  subtitle?: string | null;
  category?: string | null;
  slug?: string | null;
  icon_name: string;
  short_description: string;
  full_description?: string | null;
  is_active?: boolean;
  sort_order?: number;
  tiers: ServiceTier[];
}

export interface AgencyProject {
  id: string;
  project_name: string;
  enterprise_name: string;
  challenge: string;
  solution: string;
  badge_text: string;
  is_featured: boolean;
}

export interface HeroContent {
  headline: string;
  subheadline: string;
  hero_image_url: string;
  primary_cta: string;
  secondary_cta: string;
  badges: string[];
}