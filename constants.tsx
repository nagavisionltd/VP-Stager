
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

export const INITIAL_CREDITS = 1000;
export const COST_STAGED_IMAGE = 50;
export const COST_STAGED_VIDEO = 200;
