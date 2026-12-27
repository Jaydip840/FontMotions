export interface FontItem {
  id: string;
  name: string;
  fileName: string;
  format: string;
  category: string;
  subCategory?: string;
  tags: string[];
  weight: number;
  style: string;
  sizeBytes: number;
  url: string;
}

export interface StudioSettings {
  text: string;
  size: number;
  letterSpacing: number;
  lineHeight: number;
  weight: number;
  textTransform: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  textAlign: 'left' | 'center' | 'right';
  textColor: string;
  backgroundColor: string;
  glowEffect: boolean;
}

export type SPAView = 'catalog' | 'premium' | 'favorites' | 'animations' | 'colors' | 'about' | 'faq' | 'policy';

export type AEDimensionFilter = 'all' | '2d' | '3d' | 'counters' | 'cards';

export type ColorsTabFilter = 'all' | 'combos' | 'solids';

export interface FontPair {
  headingFont: FontItem;
  bodyFont: FontItem;
  title: string;
  subtitle: string;
  sampleBody: string;
}
