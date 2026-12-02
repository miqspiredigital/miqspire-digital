export interface ServiceTier {
  tier_number: number;
  name: string;
  price: number;
  deliverables: string[];
}

export interface AgencyService {
  id: string;
  title: string;
  slug: string;
  icon_name: string;
  short_description: string;
  starting_price_label: string;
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