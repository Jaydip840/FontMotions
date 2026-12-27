export interface ColorSwatch {
  name: string;
  hex: string;
  role?: string;
  textHex?: string; // Recommended matching font color
}

export type ColorComboCategory =
  | 'Editorial & Luxury'
  | 'Bold & Viral'
  | 'Dark & Moody'
  | 'Soft & Minimal'
  | 'Tech & Neon';

export interface ColorCombination {
  id: string;
  name: string;
  category: ColorComboCategory;
  description: string;
  tags: string[];
  colors: ColorSwatch[];
  featured?: boolean;
}

export type SolidColorCategory =
  | 'Off-Whites & Creams'
  | 'Rich Darks'
  | 'Vibrant Accents'
  | 'Soft Pastels'
  | 'Editorial Neutrals'
  | 'Cyber & Neon';

export interface SolidColorItem {
  id: string;
  name: string;
  hex: string;
  textHex: string; // Harmonious matching font color
  category: SolidColorCategory;
  tags: string[];
  featured?: boolean;
}

export const COLOR_COMBO_CATEGORIES: ('All' | ColorComboCategory)[] = [
  'All',
  'Editorial & Luxury',
  'Bold & Viral',
  'Dark & Moody',
  'Soft & Minimal',
  'Tech & Neon',
];

export const SOLID_COLOR_CATEGORIES: ('All' | SolidColorCategory)[] = [
  'All',
  'Off-Whites & Creams',
  'Rich Darks',
  'Vibrant Accents',
  'Soft Pastels',
  'Editorial Neutrals',
  'Cyber & Neon',
];

/** Converts HEX (#RRGGBB) to formatted RGB string "R, G, B" */
export const hexToRgb = (hex: string): string => {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
};

/** Returns readable light or dark text color for any background HEX */
export const getContrastText = (hex: string): string => {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 145 ? '#0f172a' : '#f8fafc';
};

/** Computes exact WCAG relative luminance contrast ratio between two HEX colors */
const relativeLuminance = (hex: string): number => {
  const clean = hex.replace('#', '');
  const channels = [0, 2, 4].map((i) => {
    const v = parseInt(clean.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};

export const getContrastRatio = (hexA: string, hexB: string): number => {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
};

export const getWcagGrade = (ratio: number): 'AAA' | 'AA' | 'Large' | 'Soft' => {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'Large';
  return 'Soft';
};

/** Returns a smart harmonious matched font color for any swatch inside a palette */
export const getPairedSwatchText = (palette: ColorCombination, swatchIndex: number): string => {
  const swatch = palette.colors[swatchIndex];
  if (swatch.textHex) return swatch.textHex;

  // Pick the highest-contrast OTHER color from the same palette for authentic harmony
  let bestHex = getContrastText(swatch.hex);
  let bestRatio = 0;
  palette.colors.forEach((other, idx) => {
    if (idx === swatchIndex) return;
    const ratio = getContrastRatio(swatch.hex, other.hex);
    if (ratio > bestRatio) {
      bestRatio = ratio;
      bestHex = other.hex;
    }
  });
  return bestRatio >= 2.8 ? bestHex : getContrastText(swatch.hex);
};

export const COLOR_COMBINATIONS: ColorCombination[] = [
  // --- 8 FEATURED 5-COLOR VELVET LUXURY PALETTES ---
  {
    id: 'combo-velvet-red',
    name: 'Velvet Red Luxury',
    category: 'Editorial & Luxury',
    description: 'Deep velvet crimson, wine shadows, rose depth, soft cream silk, and rich cocoa black.',
    tags: ['velvet', 'red', 'wine', 'rose', 'cream', 'luxury', '5-color'],
    featured: true,
    colors: [
      { name: 'Velvet Red', hex: '#7A121C', role: 'Primary' },
      { name: 'Deep Wine', hex: '#4A0F1F', role: 'Shadow' },
      { name: 'Rose Shadow', hex: '#A44A5B', role: 'Mid' },
      { name: 'Cream Silk', hex: '#F4E1D2', role: 'Light' },
      { name: 'Cocoa Black', hex: '#1A0F10', role: 'Base' },
    ],
  },
  {
    id: 'combo-velvet-navy',
    name: 'Velvet Navy Royal',
    category: 'Editorial & Luxury',
    description: 'Deep midnight navy energized by royal blue, steel glow, ice cream, and silver mist.',
    tags: ['velvet', 'navy', 'royal blue', 'steel', 'silver', 'luxury', '5-color'],
    featured: true,
    colors: [
      { name: 'Velvet Navy', hex: '#071A2F', role: 'Shadow' },
      { name: 'Royal Blue', hex: '#1D4ED8', role: 'Vivid' },
      { name: 'Steel Glow', hex: '#7895B2', role: 'Muted' },
      { name: 'Ice Cream', hex: '#E8F1FA', role: 'Light' },
      { name: 'Silver Mist', hex: '#C9D7E5', role: 'Soft' },
    ],
  },
  {
    id: 'combo-emerald-velvet',
    name: 'Emerald Velvet Gold',
    category: 'Editorial & Luxury',
    description: 'Rich jewel green and dark emerald balanced with moss glow, soft ivory, and warm gold thread.',
    tags: ['velvet', 'emerald', 'green', 'teal', 'gold', 'ivory', '5-color'],
    featured: true,
    colors: [
      { name: 'Emerald Dark', hex: '#064E3B', role: 'Depth' },
      { name: 'Jewel Green', hex: '#0F766E', role: 'Primary' },
      { name: 'Moss Glow', hex: '#6FA89A', role: 'Muted' },
      { name: 'Ivory Soft', hex: '#F7F0E7', role: 'Neutral' },
      { name: 'Gold Thread', hex: '#C2A15A', role: 'Accent' },
    ],
  },
  {
    id: 'combo-plum-velvet',
    name: 'Plum Velvet Violet',
    category: 'Dark & Moody',
    description: 'Deep plum shadow blended with violet dust, mauve light, cream petal, and ink black.',
    tags: ['velvet', 'plum', 'violet', 'purple', 'mauve', 'dark', '5-color'],
    featured: true,
    colors: [
      { name: 'Plum Velvet', hex: '#3A153F', role: 'Shadow' },
      { name: 'Violet Dust', hex: '#8D5A97', role: 'Depth' },
      { name: 'Mauve Light', hex: '#CDB4DB', role: 'Lift' },
      { name: 'Cream Petal', hex: '#F7E6F2', role: 'Light' },
      { name: 'Ink Black', hex: '#120915', role: 'Base' },
    ],
  },
  {
    id: 'combo-bronze-gold-velvet',
    name: 'Bronze & Gold Velvet',
    category: 'Editorial & Luxury',
    description: 'Warm espresso brown layered with bronze velvet, soft gold, champagne lift, and cream light.',
    tags: ['velvet', 'bronze', 'gold', 'brown', 'champagne', 'luxury', '5-color'],
    featured: true,
    colors: [
      { name: 'Deep Brown', hex: '#2A1712', role: 'Shadow' },
      { name: 'Bronze Velvet', hex: '#8C5A2B', role: 'Warm' },
      { name: 'Gold Soft', hex: '#D6A648', role: 'Gold' },
      { name: 'Champagne', hex: '#E8D39A', role: 'Lift' },
      { name: 'Cream Light', hex: '#FFF7E8', role: 'Light' },
    ],
  },
  {
    id: 'combo-velvet-black-rouge',
    name: 'Velvet Black & Rouge',
    category: 'Dark & Moody',
    description: 'Monochrome velvet black, charcoal, smoke gray, and pearl white punctuated by rouge red.',
    tags: ['velvet', 'black', 'charcoal', 'gray', 'rouge', 'red', '5-color'],
    featured: true,
    colors: [
      { name: 'Velvet Black', hex: '#050505', role: 'Shadow' },
      { name: 'Charcoal Soft', hex: '#252525', role: 'Base' },
      { name: 'Smoke Gray', hex: '#777777', role: 'Balance' },
      { name: 'Pearl White', hex: '#F2F2EE', role: 'Light' },
      { name: 'Rouge Accent', hex: '#B21E35', role: 'Accent' },
    ],
  },
  {
    id: 'combo-rose-velvet',
    name: 'Rose Velvet Blush',
    category: 'Soft & Minimal',
    description: 'Romantic rose velvet and dusty rose softened by blush cream, warm taupe, and deep cocoa.',
    tags: ['velvet', 'rose', 'pink', 'blush', 'taupe', 'cocoa', '5-color'],
    featured: true,
    colors: [
      { name: 'Rose Velvet', hex: '#9F2D55', role: 'Primary' },
      { name: 'Dusty Rose', hex: '#C99291', role: 'Soft' },
      { name: 'Blush Cream', hex: '#FFE6EA', role: 'Light' },
      { name: 'Warm Taupe', hex: '#8B6F65', role: 'Muted' },
      { name: 'Deep Cocoa', hex: '#2A171A', role: 'Shadow' },
    ],
  },
  {
    id: 'combo-teal-velvet',
    name: 'Teal Velvet Cyan',
    category: 'Tech & Neon',
    description: 'Deep teal shadow paired with vivid velvet cyan, sea smoke, moon white, and dark ink.',
    tags: ['velvet', 'teal', 'cyan', 'aqua', 'ink', 'modern', '5-color'],
    featured: true,
    colors: [
      { name: 'Deep Teal', hex: '#0F4C5C', role: 'Shadow' },
      { name: 'Velvet Cyan', hex: '#2EC4B6', role: 'Vivid' },
      { name: 'Sea Smoke', hex: '#A8DADC', role: 'Lift' },
      { name: 'Moon White', hex: '#F8FAFC', role: 'Light' },
      { name: 'Dark Ink', hex: '#101820', role: 'Base' },
    ],
  },

  // --- 6 FEATURED 3-COLOR REFERENCE COMBINATIONS ---
  {
    id: 'combo-chalk-petrol-marigold',
    name: 'Petrol & Burnished Gold',
    category: 'Editorial & Luxury',
    description: 'Deep cinematic petrol teal balanced by clean chalk grey and punchy burnished marigold accents.',
    tags: ['petrol', 'marigold', 'gold', 'grey', 'editorial', 'youtube'],
    featured: true,
    colors: [
      { name: 'Chalk Grey', hex: '#ECEEEF', role: 'Light BG', textHex: '#1B3B48' },
      { name: 'Deep Petrol', hex: '#1B3B48', role: 'Primary', textHex: '#F2A900' },
      { name: 'Burnished Marigold', hex: '#F2A900', role: 'Accent', textHex: '#ECEEEF' },
    ],
  },
  {
    id: 'combo-oxblood-acid-volt',
    name: 'Oxblood & Acid Volt',
    category: 'Bold & Viral',
    description: 'High-impact deep oxblood paired with warm alabaster and electric acid volt for viral thumbnails and reels.',
    tags: ['oxblood', 'volt', 'neon', 'yellow', 'bold', 'viral'],
    featured: true,
    colors: [
      { name: 'Warm Alabaster', hex: '#F4F1EA', role: 'Light BG', textHex: '#3D1319' },
      { name: 'Deep Oxblood', hex: '#3D1319', role: 'Primary', textHex: '#D4FF33' },
      { name: 'Acid Volt', hex: '#D4FF33', role: 'Accent', textHex: '#3D1319' },
    ],
  },
  {
    id: 'combo-aubergine-pistachio',
    name: 'Aubergine & Pistachio',
    category: 'Editorial & Luxury',
    description: 'Smoked dark plum grounded by soft oat cream and refreshing pistachio green for modern brand edits.',
    tags: ['aubergine', 'plum', 'oat', 'pistachio', 'green', 'modern'],
    featured: true,
    colors: [
      { name: 'Smoked Aubergine', hex: '#261729', role: 'Dark BG', textHex: '#EDE6DC' },
      { name: 'Soft Oat', hex: '#EDE6DC', role: 'Surface', textHex: '#5B8F3B' },
      { name: 'Pistachio Cream', hex: '#9ED670', role: 'Accent', textHex: '#261729' },
    ],
  },
  {
    id: 'combo-spruce-hyper-coral',
    name: 'Spruce & Hyper Coral',
    category: 'Bold & Viral',
    description: 'Ultra-deep midnight spruce green sharpened with airy sage mist and vibrant hyper coral pop.',
    tags: ['spruce', 'green', 'sage', 'coral', 'orange', 'punchy'],
    featured: true,
    colors: [
      { name: 'Midnight Spruce', hex: '#0E2421', role: 'Dark BG', textHex: '#C7D6CE' },
      { name: 'Sage Mist', hex: '#C7D6CE', role: 'Surface', textHex: '#E04826' },
      { name: 'Hyper Coral', hex: '#FF5A36', role: 'Accent', textHex: '#0E2421' },
    ],
  },
  {
    id: 'combo-espresso-periwinkle',
    name: 'Espresso & Periwinkle',
    category: 'Soft & Minimal',
    description: 'Warm bitter espresso brown combined with calm sandstone beige and soft digital periwinkle blue.',
    tags: ['espresso', 'brown', 'sandstone', 'periwinkle', 'blue', 'aesthetic'],
    featured: true,
    colors: [
      { name: 'Bitter Espresso', hex: '#231916', role: 'Dark BG', textHex: '#DFD3C3' },
      { name: 'Sandstone', hex: '#DFD3C3', role: 'Surface', textHex: '#5B6FE0' },
      { name: 'Digital Periwinkle', hex: '#8C9EFF', role: 'Accent', textHex: '#231916' },
    ],
  },
  {
    id: 'combo-fig-spiced-saffron',
    name: 'Dried Fig & Saffron',
    category: 'Editorial & Luxury',
    description: 'Rich dried fig plum and ecru paper elevated by warm spiced saffron orange — ideal for storytelling.',
    tags: ['fig', 'purple', 'ecru', 'saffron', 'orange', 'autumn'],
    featured: true,
    colors: [
      { name: 'Ecru Paper', hex: '#F5EFE6', role: 'Light BG', textHex: '#5C2C4D' },
      { name: 'Dried Fig', hex: '#5C2C4D', role: 'Primary', textHex: '#E87A24' },
      { name: 'Spiced Saffron', hex: '#E87A24', role: 'Accent', textHex: '#F5EFE6' },
    ],
  },

  // --- 18 MORE PRO VIDEO & UI COLOR COMBINATIONS ---
  {
    id: 'combo-vox-documentary',
    name: 'Vox Documentary Paper',
    category: 'Editorial & Luxury',
    description: 'Signature explainer-video paper cream, crisp ink charcoal, and unmistakable highlighter yellow.',
    tags: ['vox', 'documentary', 'paper', 'yellow', 'ink', 'youtube'],
    colors: [
      { name: 'Newsprint Cream', hex: '#F4EFE6', role: 'Paper BG' },
      { name: 'Ink Charcoal', hex: '#141413', role: 'Text' },
      { name: 'Marker Yellow', hex: '#F9D616', role: 'Highlight' },
    ],
  },
  {
    id: 'combo-iman-gold-obsidian',
    name: 'Obsidian & Champagne Gold',
    category: 'Editorial & Luxury',
    description: 'High-ticket agency dark theme blending obsidian black, warm stone text, and champagne gold.',
    tags: ['gold', 'luxury', 'obsidian', 'black', 'agency'],
    colors: [
      { name: 'Obsidian', hex: '#09090B', role: 'Dark BG' },
      { name: 'Champagne Gold', hex: '#D4AF37', role: 'Accent' },
      { name: 'Warm Ivory', hex: '#FAF6EE', role: 'Text' },
    ],
  },
  {
    id: 'combo-apple-titanium',
    name: 'Keynote Titanium Dark',
    category: 'Dark & Moody',
    description: 'Minimalist keynote hardware aesthetic pairing deep space slate, brushed silver, and electric sky.',
    tags: ['apple', 'titanium', 'dark', 'silver', 'minimal'],
    colors: [
      { name: 'Space Black', hex: '#0A0B0E', role: 'Dark BG' },
      { name: 'Titanium Silver', hex: '#A1A1AA', role: 'Surface' },
      { name: 'Pro Blue', hex: '#2997FF', role: 'Accent' },
    ],
  },
  {
    id: 'combo-hormozi-viral',
    name: 'Viral Caption Pop',
    category: 'Bold & Viral',
    description: 'Maximum retention Shorts/Reels caption palette with pure jet black, bright white, and warning yellow.',
    tags: ['shorts', 'reels', 'caption', 'yellow', 'viral', 'hormozi'],
    colors: [
      { name: 'Jet Black', hex: '#0D0D0F', role: 'Stroke/BG' },
      { name: 'Pure Crisp White', hex: '#FFFFFF', role: 'Base Text' },
      { name: 'Caption Yellow', hex: '#FACC15', role: 'Active Word' },
    ],
  },
  {
    id: 'combo-cyber-tokyo',
    name: 'Cyber Tokyo Neon',
    category: 'Tech & Neon',
    description: 'Nighttime neon skyline contrast mixing deep indigo, electric cyan, and razor magenta.',
    tags: ['cyberpunk', 'neon', 'cyan', 'magenta', 'gaming'],
    colors: [
      { name: 'Midnight Indigo', hex: '#0B1026', role: 'Dark BG' },
      { name: 'Laser Cyan', hex: '#00E5FF', role: 'Primary' },
      { name: 'Tokyo Magenta', hex: '#FF2A85', role: 'Accent' },
    ],
  },
  {
    id: 'combo-after-effects-studio',
    name: 'Motion Studio Indigo',
    category: 'Tech & Neon',
    description: 'Classic motion-designer workspace pairing deep After Effects navy with soft lavender and clean white.',
    tags: ['after effects', 'ae', 'indigo', 'lavender', 'motion'],
    colors: [
      { name: 'AE Navy', hex: '#00005B', role: 'Dark BG' },
      { name: 'Motion Lavender', hex: '#9999FF', role: 'Accent' },
      { name: 'Studio White', hex: '#F4F4FF', role: 'Text' },
    ],
  },
  {
    id: 'combo-crimson-noir',
    name: 'Crimson Cinema Noir',
    category: 'Dark & Moody',
    description: 'Dramatic thriller title palette combining charcoal void, crisp bone white, and streaming cinema red.',
    tags: ['cinema', 'red', 'noir', 'thriller', 'dark'],
    colors: [
      { name: 'Void Charcoal', hex: '#111114', role: 'Dark BG' },
      { name: 'Cinema Red', hex: '#E50914', role: 'Accent' },
      { name: 'Bone White', hex: '#F5F5F0', role: 'Text' },
    ],
  },
  {
    id: 'combo-emerald-finance',
    name: 'Emerald Finance Pro',
    category: 'Dark & Moody',
    description: 'Trustworthy trading & fintech aesthetic featuring slate navy, growth emerald, and icy white.',
    tags: ['finance', 'green', 'emerald', 'crypto', 'dashboard'],
    colors: [
      { name: 'Slate Navy', hex: '#0F172A', role: 'Dark BG' },
      { name: 'Growth Emerald', hex: '#10B981', role: 'Primary' },
      { name: 'Ice Tint', hex: '#E2E8F0', role: 'Text' },
    ],
  },
  {
    id: 'combo-nordic-minimal',
    name: 'Nordic Calm Studio',
    category: 'Soft & Minimal',
    description: 'Balanced Scandinavian neutrals for clean tutorials, podcasts, and productivity setups.',
    tags: ['nordic', 'minimal', 'calm', 'beige', 'slate'],
    colors: [
      { name: 'Mist White', hex: '#F4F6F8', role: 'Light BG' },
      { name: 'Nordic Slate', hex: '#2E3A46', role: 'Primary' },
      { name: 'Warm Clay', hex: '#C89B7B', role: 'Accent' },
    ],
  },
  {
    id: 'combo-sunset-retro',
    name: '80s Synthwave Sunset',
    category: 'Tech & Neon',
    description: 'Retro-futuristic gradient poster trio blending deep ultraviolet, hot sunset pink, and bright solar amber.',
    tags: ['synthwave', '80s', 'retro', 'sunset', 'pink', 'orange'],
    colors: [
      { name: 'Deep Violet', hex: '#1A0B2E', role: 'Dark BG' },
      { name: 'Neon Pink', hex: '#FF2E97', role: 'Primary' },
      { name: 'Solar Amber', hex: '#FFBD2E', role: 'Accent' },
    ],
  },
  {
    id: 'combo-matcha-coffee',
    name: 'Matcha & Roasted Oat',
    category: 'Soft & Minimal',
    description: 'Cozy aesthetic lifestyle palette pairing warm espresso, creamy oat milk, and calm matcha leaf.',
    tags: ['matcha', 'coffee', 'aesthetic', 'vlog', 'lifestyle'],
    colors: [
      { name: 'Oat Milk', hex: '#F5F0E6', role: 'Light BG' },
      { name: 'Matcha Leaf', hex: '#6B8E5E', role: 'Primary' },
      { name: 'Roasted Bean', hex: '#3B2820', role: 'Text' },
    ],
  },
  {
    id: 'combo-terracotta-clay',
    name: 'Terracotta & Deep Teal',
    category: 'Editorial & Luxury',
    description: 'Sunbaked Mediterranean contrast fusing rich ocean teal, soft linen, and burnt terracotta.',
    tags: ['terracotta', 'teal', 'linen', 'warm', 'travel'],
    colors: [
      { name: 'Linen Sand', hex: '#F3ECE2', role: 'Light BG' },
      { name: 'Ocean Teal', hex: '#134E4A', role: 'Primary' },
      { name: 'Burnt Terracotta', hex: '#D96B43', role: 'Accent' },
    ],
  },
  {
    id: 'combo-royal-sapphire',
    name: 'Royal Sapphire & Cream',
    category: 'Editorial & Luxury',
    description: 'Timeless authority palette mixing deep royal navy, warm cream, and muted bronze gold.',
    tags: ['royal', 'blue', 'navy', 'cream', 'gold'],
    colors: [
      { name: 'Royal Sapphire', hex: '#0F2557', role: 'Dark BG' },
      { name: 'Antique Cream', hex: '#F8F4EC', role: 'Surface' },
      { name: 'Bronze Gold', hex: '#C69C6D', role: 'Accent' },
    ],
  },
  {
    id: 'combo-electric-sport',
    name: 'Turbo Sports Contrast',
    category: 'Bold & Viral',
    description: 'High-adrenaline athletic branding combining carbon black, stark white, and high-vis signal orange.',
    tags: ['sports', 'orange', 'black', 'fitness', 'energy'],
    colors: [
      { name: 'Carbon Black', hex: '#121214', role: 'Dark BG' },
      { name: 'Signal Orange', hex: '#FF4500', role: 'Accent' },
      { name: 'Track White', hex: '#FAFAFA', role: 'Text' },
    ],
  },
  {
    id: 'combo-pastel-y2k',
    name: 'Soft Pastel Dream',
    category: 'Soft & Minimal',
    description: 'Airy modern creator palette blending lavender cloud, blush rose, and refreshing sky mint.',
    tags: ['pastel', 'y2k', 'pink', 'lavender', 'mint', 'soft'],
    colors: [
      { name: 'Lavender Cloud', hex: '#EAE4FF', role: 'Surface' },
      { name: 'Blush Rose', hex: '#FFB3C6', role: 'Primary' },
      { name: 'Sky Mint', hex: '#A8E6CF', role: 'Accent' },
    ],
  },
  {
    id: 'combo-cobalt-clean',
    name: 'Electric Cobalt SaaS',
    category: 'Tech & Neon',
    description: 'Crisp tech startup interface palette uniting pure icy canvas, cobalt blue, and deep ink slate.',
    tags: ['cobalt', 'blue', 'saas', 'ui', 'startup', 'clean'],
    colors: [
      { name: 'Ice Canvas', hex: '#F8FAFC', role: 'Light BG' },
      { name: 'Electric Cobalt', hex: '#2563EB', role: 'Primary' },
      { name: 'Ink Slate', hex: '#0F172A', role: 'Text' },
    ],
  },
  {
    id: 'combo-burgundy-velvet',
    name: 'Velvet Burgundy & Rose',
    category: 'Dark & Moody',
    description: 'Cinema fashion aesthetic combining dark wine velvet, soft champagne blush, and deep obsidian.',
    tags: ['burgundy', 'wine', 'rose', 'fashion', 'dark'],
    colors: [
      { name: 'Deep Wine', hex: '#2B0D14', role: 'Dark BG' },
      { name: 'Velvet Crimson', hex: '#881337', role: 'Primary' },
      { name: 'Champagne Blush', hex: '#F3D8C7', role: 'Accent' },
    ],
  },
  {
    id: 'combo-matrix-terminal',
    name: 'Terminal Phosphor',
    category: 'Tech & Neon',
    description: 'Classic developer & hacker HUD look pairing pure dark slate with phosphor green and cool grey.',
    tags: ['matrix', 'terminal', 'green', 'hacker', 'code'],
    colors: [
      { name: 'CRT Black', hex: '#050806', role: 'Dark BG' },
      { name: 'Phosphor Green', hex: '#4ADE80', role: 'Primary' },
      { name: 'Terminal Dim', hex: '#86EFAC', role: 'Accent' },
    ],
  },
];

export const SOLID_COLORS: SolidColorItem[] = [
  // --- 6 FEATURED OFF-WHITE & CREAM REFERENCE SWATCHES ---
  { id: 'solid-alice-blue', name: 'Alice Blue', hex: '#F0F8FF', textHex: '#7A99B5', category: 'Off-Whites & Creams', tags: ['white', 'ice', 'blue', 'soft', 'clean'], featured: true },
  { id: 'solid-ghost-white', name: 'Ghost White', hex: '#F8F8FF', textHex: '#9C9AB8', category: 'Off-Whites & Creams', tags: ['white', 'lavender', 'minimal', 'light'], featured: true },
  { id: 'solid-honeydew', name: 'Honeydew', hex: '#F0FFF0', textHex: '#7EA888', category: 'Off-Whites & Creams', tags: ['white', 'mint', 'green', 'fresh'], featured: true },
  { id: 'solid-isabelline', name: 'Isabelline', hex: '#F4F0EC', textHex: '#8E7D6C', category: 'Off-Whites & Creams', tags: ['cream', 'paper', 'warm', 'beige'], featured: true },
  { id: 'solid-cosmic-latte', name: 'Cosmic Latte', hex: '#FFF8E7', textHex: '#C2AD88', category: 'Off-Whites & Creams', tags: ['cream', 'latte', 'gold', 'warm'], featured: true },
  { id: 'solid-magnolia', name: 'Magnolia', hex: '#F8F4FF', textHex: '#AA8CB8', category: 'Off-Whites & Creams', tags: ['white', 'lilac', 'purple', 'soft'], featured: true },

  // --- RICH DARKS ---
  { id: 'solid-deep-petrol', name: 'Deep Petrol', hex: '#1B3B48', textHex: '#F2A900', category: 'Rich Darks', tags: ['teal', 'dark', 'blue', 'cinema'] },
  { id: 'solid-deep-oxblood', name: 'Deep Oxblood', hex: '#3D1319', textHex: '#D4FF33', category: 'Rich Darks', tags: ['red', 'wine', 'dark', 'maroon'] },
  { id: 'solid-smoked-aubergine', name: 'Smoked Aubergine', hex: '#261729', textHex: '#EDE6DC', category: 'Rich Darks', tags: ['purple', 'plum', 'dark', 'moody'] },
  { id: 'solid-midnight-spruce', name: 'Midnight Spruce', hex: '#0E2421', textHex: '#C7D6CE', category: 'Rich Darks', tags: ['green', 'forest', 'dark', 'teal'] },
  { id: 'solid-bitter-espresso', name: 'Bitter Espresso', hex: '#231916', textHex: '#DFD3C3', category: 'Rich Darks', tags: ['brown', 'coffee', 'dark', 'warm'] },
  { id: 'solid-dried-fig', name: 'Dried Fig', hex: '#5C2C4D', textHex: '#E87A24', category: 'Rich Darks', tags: ['plum', 'purple', 'berry', 'luxury'] },

  // --- VIBRANT ACCENTS ---
  { id: 'solid-burnished-marigold', name: 'Burnished Marigold', hex: '#F2A900', textHex: '#1B3B48', category: 'Vibrant Accents', tags: ['yellow', 'gold', 'orange', 'warm'] },
  { id: 'solid-acid-volt', name: 'Acid Volt', hex: '#D4FF33', textHex: '#3D1319', category: 'Vibrant Accents', tags: ['lime', 'yellow', 'neon', 'volt'] },
  { id: 'solid-hyper-coral', name: 'Hyper Coral', hex: '#FF5A36', textHex: '#0E2421', category: 'Vibrant Accents', tags: ['coral', 'orange', 'red', 'bright'] },
  { id: 'solid-spiced-saffron', name: 'Spiced Saffron', hex: '#E87A24', textHex: '#F5EFE6', category: 'Vibrant Accents', tags: ['saffron', 'orange', 'spice', 'warm'] },
  { id: 'solid-cinema-red', name: 'Cinema Red', hex: '#E50914', textHex: '#FFF5F5', category: 'Vibrant Accents', tags: ['red', 'netflix', 'bold', 'action'] },
  { id: 'solid-electric-cobalt', name: 'Electric Cobalt', hex: '#2563EB', textHex: '#EFF6FF', category: 'Vibrant Accents', tags: ['blue', 'cobalt', 'ui', 'primary'] },

  // --- SOFT PASTELS ---
  { id: 'solid-pistachio-cream', name: 'Pistachio Cream', hex: '#9ED670', textHex: '#261729', category: 'Soft Pastels', tags: ['green', 'pistachio', 'pastel', 'fresh'] },
  { id: 'solid-digital-periwinkle', name: 'Digital Periwinkle', hex: '#8C9EFF', textHex: '#231916', category: 'Soft Pastels', tags: ['blue', 'purple', 'periwinkle', 'soft'] },
  { id: 'solid-blush-rose', name: 'Blush Rose', hex: '#FFB3C6', textHex: '#59162B', category: 'Soft Pastels', tags: ['pink', 'rose', 'soft', 'pastel'] },
  { id: 'solid-sky-mint', name: 'Sky Mint', hex: '#A8E6CF', textHex: '#0E3B30', category: 'Soft Pastels', tags: ['mint', 'green', 'aqua', 'calm'] },
  { id: 'solid-lavender-cloud', name: 'Lavender Cloud', hex: '#EAE4FF', textHex: '#43307A', category: 'Soft Pastels', tags: ['lavender', 'lilac', 'light', 'soft'] },
  { id: 'solid-butter-cream', name: 'Butter Cream', hex: '#FCEFB4', textHex: '#4A360D', category: 'Soft Pastels', tags: ['yellow', 'cream', 'butter', 'warm'] },

  // --- EDITORIAL NEUTRALS ---
  { id: 'solid-chalk-grey', name: 'Chalk Grey', hex: '#ECEEEF', textHex: '#1B3B48', category: 'Editorial Neutrals', tags: ['grey', 'light', 'neutral', 'clean'] },
  { id: 'solid-warm-alabaster', name: 'Warm Alabaster', hex: '#F4F1EA', textHex: '#3D1319', category: 'Editorial Neutrals', tags: ['cream', 'beige', 'paper', 'neutral'] },
  { id: 'solid-soft-oat', name: 'Soft Oat', hex: '#EDE6DC', textHex: '#5B8F3B', category: 'Editorial Neutrals', tags: ['oat', 'beige', 'warm', 'minimal'] },
  { id: 'solid-sage-mist', name: 'Sage Mist', hex: '#C7D6CE', textHex: '#18362F', category: 'Editorial Neutrals', tags: ['sage', 'green', 'muted', 'grey'] },
  { id: 'solid-sandstone', name: 'Sandstone', hex: '#DFD3C3', textHex: '#3E2D22', category: 'Editorial Neutrals', tags: ['sand', 'beige', 'tan', 'earth'] },
  { id: 'solid-ecru-paper', name: 'Ecru Paper', hex: '#F5EFE6', textHex: '#5C2C4D', category: 'Editorial Neutrals', tags: ['ecru', 'paper', 'offwhite', 'editorial'] },

  // --- CYBER & NEON ---
  { id: 'solid-ae-lavender', name: 'Motion Lavender', hex: '#9999FF', textHex: '#00005B', category: 'Cyber & Neon', tags: ['ae', 'lavender', 'indigo', 'motion'] },
  { id: 'solid-laser-cyan', name: 'Laser Cyan', hex: '#00E5FF', textHex: '#071422', category: 'Cyber & Neon', tags: ['cyan', 'neon', 'cyber', 'glow'] },
  { id: 'solid-tokyo-magenta', name: 'Tokyo Magenta', hex: '#FF2A85', textHex: '#FFF0F7', category: 'Cyber & Neon', tags: ['pink', 'magenta', 'neon', 'cyber'] },
  { id: 'solid-phosphor-green', name: 'Phosphor Green', hex: '#4ADE80', textHex: '#052E16', category: 'Cyber & Neon', tags: ['green', 'matrix', 'neon', 'code'] },
  { id: 'solid-hyper-violet', name: 'Hyper Violet', hex: '#8B5CF6', textHex: '#F5F3FF', category: 'Cyber & Neon', tags: ['violet', 'purple', 'ui', 'neon'] },
  { id: 'solid-solar-amber', name: 'Solar Amber', hex: '#FFBD2E', textHex: '#2A1802', category: 'Cyber & Neon', tags: ['amber', 'yellow', 'gold', 'glow'] },
];
