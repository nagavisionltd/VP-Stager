
import { StagingStyle } from './types';

export const STAGING_STYLES: StagingStyle[] = [
  {
    id: 'modern',
    name: 'Modern Minimalist',
    description: 'Clean lines, neutral colors, and functional furniture.',
    thumbnail: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=400',
    promptSuffix: 'staged with modern minimalist furniture, designer lamps, light wood flooring, and large green plants in the corner.'
  },
  {
    id: 'scandinavian',
    name: 'Scandinavian',
    description: 'Bright, airy, and cozy with natural wood and soft textures.',
    thumbnail: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&q=80&w=400',
    promptSuffix: 'staged with Scandinavian style furniture, white and grey color palette, cozy throw blankets, and warm wooden accents.'
  },
  {
    id: 'industrial',
    name: 'Industrial Urban',
    description: 'Exposed elements, leather, and dark metal accents.',
    thumbnail: 'https://images.unsplash.com/photo-1515549832467-8783363e19b6?auto=format&fit=crop&q=80&w=400',
    promptSuffix: 'staged with industrial furniture, a brown leather sofa, black metal bookshelves, and warm Edison bulb lighting.'
  },
  {
    id: 'traditional',
    name: 'Modern Traditional',
    description: 'Classic elegance with a contemporary twist.',
    thumbnail: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=400',
    promptSuffix: 'staged with modern traditional furniture, upholstered armchairs, mahogany coffee table, and classical wall art.'
  },
  {
    id: 'bohemian',
    name: 'Boho Chic',
    description: 'Eclectic, vibrant, and full of character.',
    thumbnail: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=400',
    promptSuffix: 'staged with bohemian furniture, colorful rugs, woven wall hangings, multiple hanging plants, and low seating.'
  }
];

export interface ShowcaseImage {
  label: string;
  styleId: string;
  url: string;
}

export const SHOWCASE_IMAGES: ShowcaseImage[] = [
  { label: 'Modern Living', styleId: 'modern', url: 'https://images.unsplash.com/photo-1567016432779-094069958ad5?auto=format&fit=crop&q=80&w=800' },
  { label: 'Scandinavian Bedroom', styleId: 'scandinavian', url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&q=80&w=800' },
  { label: 'Boho Workspace', styleId: 'bohemian', url: 'https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&q=80&w=800' },
  { label: 'Industrial Urban', styleId: 'industrial', url: 'https://images.unsplash.com/photo-1515549832467-8783363e19b6?auto=format&fit=crop&q=80&w=800' },
  { label: 'Classic Library', styleId: 'traditional', url: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&q=80&w=800' },
  { label: 'Minimal Lounge', styleId: 'modern', url: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&q=80&w=800' },
];

export const ITEMS_PER_VIEW = 3;
export const MAX_INDEX = Math.max(0, SHOWCASE_IMAGES.length - ITEMS_PER_VIEW);

export const INITIAL_CREDITS = 1000;
export const COST_STAGED_IMAGE = 50;
export const COST_STAGED_VIDEO = 200;

export interface PricingTier {
  id: string;
  name: string;
  price: number;
  images: number;
  videos: number;
  features: string[];
  popular?: boolean;
  cta: string;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 0,
    images: 5,
    videos: 0,
    features: ['5 staged images/month', '720p quality', '5 design styles', 'Standard processing'],
    cta: 'Start Free',
  },
  {
    id: 'pro',
    name: 'Professional',
    price: 29,
    images: 25,
    videos: 2,
    features: ['25 staged images/month', '2 video tours/month', '1080p & 4K quality', 'All design styles', 'Priority processing', 'No watermarks'],
    popular: true,
    cta: 'Get Professional',
  },
  {
    id: 'agency',
    name: 'Agency',
    price: 79,
    images: 100,
    videos: 10,
    features: ['100 staged images/month', '10 video tours/month', '4K quality', 'All design styles', 'Priority processing', 'No watermarks', 'Team seats (3)', 'API access', 'Custom branding'],
    cta: 'Get Agency',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 199,
    images: 500,
    videos: 50,
    features: ['500 staged images/month', '50 video tours/month', '4K quality', 'All design styles', 'Priority processing', 'No watermarks', 'Unlimited team seats', 'API access', 'Custom branding', 'Dedicated support', 'SLA guarantee', 'Custom AI model training'],
    cta: 'Contact Sales',
  },
];
