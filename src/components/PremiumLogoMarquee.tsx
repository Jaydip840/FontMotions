import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Copy, Check, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react';

interface PaletteChip {
  name: string;
  hex: string;
}

export interface MarqueeFontItem {
  name: string;
  src: string;
  group: 'Luxury Logo Font' | 'Tall Condensed Font';
  heightClass: string;
  modalHeightClass: string;
  designer: string;
  style: string;
  license: string;
  licenseTone: 'free' | 'demo' | 'paid';
  bestFor: string;
  description: string;
  features: string[];
  pairings: PaletteChip[];
  sources: { label: string; url: string }[];
  licenseNote: string;
}

export const PREMIUM_LOGO_FONTS: MarqueeFontItem[] = [
  {
    name: 'Therist',
    src: '/premium-logos/therist.png',
    group: 'Luxury Logo Font',
    heightClass: 'h-[30px] sm:h-[38px]',
    modalHeightClass: 'h-[62px] sm:h-[78px]',
    designer: 'Say Studio',
    style: 'High-Contrast Logo Serif',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Luxury Fashion, Jewelry, Skincare & Editorial Logos',
    description:
      'A sleek high-contrast serif crafted for upscale brand wordmarks. Dramatic thin hairlines and sweeping looped terminals give single-word logos an unmistakable couture feel.',
    features: ['Looped T & t Terminals', 'High-Contrast Hairlines', 'Editorial Wordmark Balance', 'Luxury Branding Ready'],
    pairings: [
      { name: 'Velvet Black', hex: '#050505' },
      { name: 'Ivory Soft', hex: '#F7F0E7' },
      { name: 'Gold Thread', hex: '#C2A15A' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=therist' },
      { label: 'Find on 1001Fonts', url: 'https://www.1001fonts.com/search.html?searchTerm=therist' },
    ],
    licenseNote:
      'FontMotions only hosts open-license fonts directly. Therist is released as a personal-use demo by Say Studio — use the official links below to download the demo or purchase a commercial license.',
  },
  {
    name: 'Galins',
    src: '/premium-logos/galins.png',
    group: 'Luxury Logo Font',
    heightClass: 'h-[34px] sm:h-[42px]',
    modalHeightClass: 'h-[72px] sm:h-[90px]',
    designer: 'BrandSemut',
    style: 'Modern Ligature Serif',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Beauty Brands, Magazines, Cosmetics & Chic Packaging',
    description:
      'A chic modern serif defined by flowing lowercase ligatures — like the arched g-to-a connection — balancing bold expressive curves with crisp editorial legibility.',
    features: ['Connected g-a Ligature', 'Bold Curved Contrast', 'High-Fashion Lowercase', 'Packaging & Magazine Ready'],
    pairings: [
      { name: 'Deep Wine', hex: '#4A0F1F' },
      { name: 'Cream Silk', hex: '#F4E1D2' },
      { name: 'Rose Shadow', hex: '#A44A5B' },
    ],
    sources: [
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=galins' },
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=galins' },
    ],
    licenseNote:
      'FontMotions only hosts open-license fonts directly. Galins is released as a personal-use demo by BrandSemut — use the official links below to download the demo or purchase a commercial license.',
  },
  {
    name: 'Billgest',
    src: '/premium-logos/billgest.png',
    group: 'Luxury Logo Font',
    heightClass: 'h-[32px] sm:h-[40px]',
    modalHeightClass: 'h-[68px] sm:h-[86px]',
    designer: 'BrandSemut',
    style: 'Classy Bold Display Serif',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Signature Logos, Luxury Cafes, Boutiques & Headlines',
    description:
      'A refined bold display serif featuring crisp vertical stems paired with graceful decorative arches such as the signature s-to-t loop and sculpted lowercase g.',
    features: ['Decorative s-t Arch', 'Sculpted Descenders', 'Strong Vertical Rhythm', 'Product & Brand Headlines'],
    pairings: [
      { name: 'Emerald Dark', hex: '#064E3B' },
      { name: 'Champagne', hex: '#E8D39A' },
      { name: 'Cream Light', hex: '#FFF7E8' },
    ],
    sources: [
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=billgest' },
      { label: 'Find on 1001Fonts', url: 'https://www.1001fonts.com/search.html?searchTerm=billgest' },
    ],
    licenseNote:
      'FontMotions only hosts open-license fonts directly. Billgest is released as a personal-use demo by BrandSemut — use the official links below to download the demo or purchase a commercial license.',
  },
  {
    name: 'Kolase',
    src: '/premium-logos/kolase.png',
    group: 'Luxury Logo Font',
    heightClass: 'h-[30px] sm:h-[38px]',
    modalHeightClass: 'h-[62px] sm:h-[78px]',
    designer: 'Say Studio / Glorytype',
    style: 'Artistic Looped Swash Serif',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Creative Studios, Art Brands, Perfume & Posters',
    description:
      'An expressive editorial display typeface blending tall structured stems with playful calligraphic loops across the k, s, and e — ideal for memorable brand signatures.',
    features: ['Signature Looped K', 'Flowing s-e Swashes', 'Sculpted Minimal Contrast', 'Distinctive Poster Identity'],
    pairings: [
      { name: 'Plum Velvet', hex: '#3A153F' },
      { name: 'Cream Petal', hex: '#F7E6F2' },
      { name: 'Violet Dust', hex: '#8D5A97' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=kolase' },
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=kolase' },
    ],
    licenseNote:
      'FontMotions only hosts open-license fonts directly. Kolase is released as a personal-use demo by its creator — use the official links below to download the demo or purchase a commercial license.',
  },
  {
    name: 'Carena',
    src: '/premium-logos/carena.png',
    group: 'Luxury Logo Font',
    heightClass: 'h-[28px] sm:h-[36px]',
    modalHeightClass: 'h-[58px] sm:h-[72px]',
    designer: 'BrandSemut',
    style: 'Retro-Luxury Fluid Serif',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Coffee Brands, Apparel, Retro Packaging & Badges',
    description:
      'A chunky, warm, retro-modern ligature serif with silky connected strokes that melt naturally from letter to letter. Built for confident, tactile logo wordmarks.',
    features: ['Chunky Warm Terminals', 'Connected e-n Ligature', 'Bold Ball Terminal C', 'Retro-Modern Luxury Tone'],
    pairings: [
      { name: 'Deep Brown', hex: '#2A1712' },
      { name: 'Bronze Velvet', hex: '#8C5A2B' },
      { name: 'Cream Light', hex: '#FFF7E8' },
    ],
    sources: [
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=carena' },
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=carena' },
    ],
    licenseNote:
      'FontMotions only hosts open-license fonts directly. Carena is released as a personal-use demo by BrandSemut — use the official links below to download the demo or purchase a commercial license.',
  },
  {
    name: 'RUCAS',
    src: '/premium-logos/rucas.png',
    group: 'Luxury Logo Font',
    heightClass: 'h-[28px] sm:h-[35px]',
    modalHeightClass: 'h-[56px] sm:h-[70px]',
    designer: 'Vroz Studio',
    style: 'Modern Luxury Editorial Serif',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'High-Fashion Labels, Editorial Mastheads, Watches & Jewelry',
    description:
      'A razor-sharp all-caps luxury serif characterized by its iconic dot-accented R stem and sweeping curved crossbar on the A. Clean, commanding, and timeless.',
    features: ['Iconic Dot-Stem R', 'Curved A Crossbar', 'Sharp All-Caps Geometry', 'Watch & Couture Ready'],
    pairings: [
      { name: 'Velvet Navy', hex: '#071A2F' },
      { name: 'Ice Cream', hex: '#E8F1FA' },
      { name: 'Rouge Accent', hex: '#B21E35' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=rucas' },
      { label: 'Find on iFonts', url: 'https://ifonts.xyz/?s=rucas' },
    ],
    licenseNote:
      'FontMotions only hosts open-license fonts directly. RUCAS is released as a personal-use demo by Vroz Studio — use the official links below to download the demo or purchase a commercial license.',
  },
  {
    name: 'King',
    src: '/premium-logos/king.png',
    group: 'Luxury Logo Font',
    heightClass: 'h-[30px] sm:h-[38px]',
    modalHeightClass: 'h-[68px] sm:h-[86px]',
    designer: 'Independent Foundry',
    style: 'Futuristic Rounded Logo Sans',
    license: 'Check Official Listing',
    licenseTone: 'demo',
    bestFor: 'Tech Startups, Automotive, Streetwear & Modern Wordmarks',
    description:
      'A bold geometric rounded logo font with signature detached K shapes, soft dot counters, and a swooping lowercase g descender built for unforgettable brand marks.',
    features: ['Detached Geometric K', 'Floating Dot Terminals', 'Bold Rounded Weight', 'Startup & Tech Ready'],
    pairings: [
      { name: 'Mint Glow', hex: '#B8F5CE' },
      { name: 'Forest Charcoal', hex: '#141B17' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
    sources: [
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=king+logo+font' },
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=king+rounded+font' },
    ],
    licenseNote:
      'Verify licensing terms on the official download page before using King in commercial branding or client work.',
  },
  {
    name: 'BURNODS',
    src: '/premium-logos/burnods.png',
    group: 'Luxury Logo Font',
    heightClass: 'h-[24px] sm:h-[30px]',
    modalHeightClass: 'h-[50px] sm:h-[64px]',
    designer: 'Akhmad Riyan Danuarta (NuType)',
    style: 'Heavy Geometric Rounded Sans',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Gaming Brands, Automotive, Tech Logos & Bold Titles',
    description:
      'An ultra-bold rounded geometric display sans from NuType with tight chamfered inner counters and clean metallic-ready weight built for automotive and creator logos.',
    features: ['Chunky Rounded Corners', 'Bold Geometric Stems', 'Metallic-Ready Weight', 'Automotive & Esports Vibe'],
    pairings: [
      { name: 'Deep Teal', hex: '#0F4C5C' },
      { name: 'Soft Mint', hex: '#B8F5CE' },
      { name: 'Dark Ink', hex: '#101820' },
    ],
    sources: [
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=burnods' },
      { label: 'Find on CDNFonts', url: 'https://www.cdnfonts.com/search?q=burnods' },
    ],
    licenseNote:
      'Burnods by Akhmad Riyan Danuarta (NuType / Figih Ryanf) is free for personal use only. Commercial projects require purchasing a license from Creative Market.',
  },
  {
    name: 'BAMZER',
    src: '/premium-logos/bamzer.png',
    group: 'Luxury Logo Font',
    heightClass: 'h-[25px] sm:h-[31px]',
    modalHeightClass: 'h-[52px] sm:h-[66px]',
    designer: 'Iqbal Pauji (Typebae)',
    style: 'Monoline Looped Display Sans',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Minimalist Logos, Fashion Labels, Studios & Luxury Tech',
    description:
      'A sleek ultra-thin geometric display typeface by Typebae accented with effortless signature loops inside the B and M — pure modern elegance in a single line weight.',
    features: ['Signature B & M Loops', 'Ultra-Clean Monoline', 'Minimal Luxury Feel', 'High-End Wordmark Ready'],
    pairings: [
      { name: 'Velvet Black', hex: '#050505' },
      { name: 'Mint Light', hex: '#B8F5CE' },
      { name: 'Gold Thread', hex: '#C2A15A' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=bamzer' },
      { label: 'Find on 1001Fonts', url: 'https://www.1001fonts.com/search.html?searchTerm=bamzer' },
    ],
    licenseNote:
      'Bamzer by Iqbal Pauji (Typebae) is free for personal use only. Commercial usage strictly requires purchasing a license from typebae.com.',
  },
  {
    name: 'NOTCHE',
    src: '/premium-logos/notche.png',
    group: 'Luxury Logo Font',
    heightClass: 'h-[24px] sm:h-[30px]',
    modalHeightClass: 'h-[50px] sm:h-[64px]',
    designer: 'Indotype / Creatifont Studios',
    style: 'Futuristic Notched Display Sans',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Supercar Edits, Sci-Fi Branding, Esports & Tech Logos',
    description:
      'A razor-sharp industrial display font sliced with crisp diagonal notch cuts across the N, T, H, and E — built to stand out on automotive reels and futuristic logos.',
    features: ['Crisp Stencil Notches', 'Automotive Edge Cuts', 'Strong Block Symmetry', 'Sci-Fi & Reel Titles'],
    pairings: [
      { name: 'Dark Ink', hex: '#0B1215' },
      { name: 'Soft Mint', hex: '#B8F5CE' },
      { name: 'Signal Red', hex: '#DC2626' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=notche' },
      { label: 'Find on Fontspring', url: 'https://www.fontspring.com/search?q=notche' },
    ],
    licenseNote:
      'Notche is distributed as a demo for personal use only. Full commercial licenses are available via Creative Market, Fontspring, or Envato Elements.',
  },
  {
    name: 'Rugis',
    src: '/premium-logos/rugis.png',
    group: 'Luxury Logo Font',
    heightClass: 'h-[30px] sm:h-[38px]',
    modalHeightClass: 'h-[66px] sm:h-[84px]',
    designer: 'Jarnawi Saja (Grontype)',
    style: 'Modern Rounded Display Sans',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Creative Brands, Apparel, Youth Labels & Bold Logos',
    description:
      'A playful yet clean rounded display font by Grontype with unmistakable sculpted terminals on the R and g — instant personality for standout logos and headers.',
    features: ['Sculpted R & g Cuts', 'Thick Rounded Strokes', 'Friendly Modern Tone', 'Apparel & Studio Ready'],
    pairings: [
      { name: 'Emerald Dark', hex: '#064E3B' },
      { name: 'Mint Light', hex: '#B8F5CE' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
    sources: [
      { label: 'Find on Grontype', url: 'https://grontype.com/?s=rugis' },
      { label: 'Find on MyFonts', url: 'https://www.myfonts.com/search?query=rugis' },
    ],
    licenseNote:
      'Rugis by Jarnawi Saja (Grontype) requires a commercial license for business, branding, or client work — visit Grontype or MyFonts for official tiers.',
  },
];

export const TALL_CONDENSED_FONTS: MarqueeFontItem[] = [
  {
    name: 'Hochland',
    src: '/tall-fonts/hochland.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[34px] sm:h-[42px]',
    modalHeightClass: 'h-[78px] sm:h-[96px]',
    designer: 'Zealab Fonts Division',
    style: 'Ultra-Tall Condensed Display',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Posters, Reels Captions, Movie Titles & Sports Graphics',
    description:
      'A towering, tight-tracked condensed typeface with architectural verticals and signature extended baseline strokes built to command vertical frames and bold edits.',
    features: ['Ultra-Tall Proportions', 'Tight Headline Tracking', 'Extended L-A Accent', 'Poster & Reel Ready'],
    pairings: [
      { name: 'Crimson Red', hex: '#8E0000' },
      { name: 'Warm Cream', hex: '#F7EADA' },
      { name: 'Obsidian', hex: '#0B0F17' },
    ],
    sources: [
      { label: 'Find on Creative Fabrica', url: 'https://www.creativefabrica.com/search/?query=hochland+font' },
      { label: 'Find on Envato', url: 'https://elements.envato.com/fonts/hochland' },
    ],
    licenseNote:
      'Hochland is a creator-distributed display font. Use the official links below to check the personal-use demo or commercial license from Zealab Fonts Division.',
  },
  {
    name: 'BRANDON',
    src: '/tall-fonts/brandon.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[32px] sm:h-[40px]',
    modalHeightClass: 'h-[70px] sm:h-[88px]',
    designer: 'Independent Foundry',
    style: 'Heavy Condensed Block Sans',
    license: 'Check Official Listing',
    licenseTone: 'demo',
    bestFor: 'Bold Thumbnails, Streetwear, Flyers & Athletic Edits',
    description:
      'A punchy, squared-off condensed sans with heavy vertical weight and clean chamfered corners — engineered for instant readability at massive poster sizes.',
    features: ['Chamfered Block Corners', 'Heavy Vertical Weight', 'All-Caps Authority', 'High-Impact Thumbnails'],
    pairings: [
      { name: 'Deep Crimson', hex: '#940000' },
      { name: 'Soft Sand', hex: '#F7EADA' },
      { name: 'Ink Black', hex: '#0A0A0A' },
    ],
    sources: [
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=brandon+condensed' },
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=brandon+condensed' },
    ],
    licenseNote:
      'Always verify the specific EULA on the official listing before using this font in commercial or client branding projects.',
  },
  {
    name: 'Outward',
    src: '/tall-fonts/outward.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[34px] sm:h-[44px]',
    modalHeightClass: 'h-[80px] sm:h-[98px]',
    designer: 'Raoul Audouin (Velvetyne)',
    style: 'Ultra-Condensed Block Display',
    license: 'SIL OFL 1.1 (Free Commercial)',
    licenseTone: 'free',
    bestFor: 'Editorial Posters, Music Videos, Streetwear & Kinetic Type',
    description:
      'An iconic open-source ultra-condensed display font from Velvetyne Type Foundry. Monumental stacked blocks and tight stencil-like cuts look unbelievable in After Effects edits.',
    features: ['SIL OFL Open Source', 'Monumental Block Cuts', 'Free Commercial Use', 'Kinetic Edit Favorite'],
    pairings: [
      { name: 'Velvet Crimson', hex: '#8E0000' },
      { name: 'Ivory Cream', hex: '#F7EADA' },
      { name: 'Charcoal', hex: '#141414' },
    ],
    sources: [
      { label: 'Official Velvetyne GitHub', url: 'https://github.com/velvetyne/Outward' },
      { label: 'Find on Fontesk', url: 'https://fontesk.com/?s=outward' },
    ],
    licenseNote:
      'Outward is 100% open-source under the SIL Open Font License (OFL 1.1) — free for both personal and commercial projects, branding, and video edits.',
  },
  {
    name: 'Luciana',
    src: '/tall-fonts/luciana.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[34px] sm:h-[44px]',
    modalHeightClass: 'h-[80px] sm:h-[98px]',
    designer: 'VP Creative Shop',
    style: 'Tall Condensed Editorial',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Fashion Reels, Beauty Posters, Editorial Titles & Lookbooks',
    description:
      'An ultra-slim, razor-tall condensed display font with crisp open cuts that create dramatic height and vertical rhythm on minimalist posters and reel covers.',
    features: ['Ultra-Slim Vertical Stems', 'Editorial Cut Detailing', 'High Vertical Impact', 'Lookbook & Reel Ready'],
    pairings: [
      { name: 'Garnet Red', hex: '#8E0000' },
      { name: 'Blush Cream', hex: '#F7EADA' },
      { name: 'Rich Black', hex: '#080808' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=luciana' },
      { label: 'Find on Creative Fabrica', url: 'https://www.creativefabrica.com/search/?query=luciana+font' },
    ],
    licenseNote:
      'Free demo versions are strictly for personal evaluation. Purchase a commercial license from the official foundry for client or business work.',
  },
  {
    name: 'Theadzan',
    src: '/tall-fonts/theadzan.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[34px] sm:h-[42px]',
    modalHeightClass: 'h-[76px] sm:h-[94px]',
    designer: 'Almarkha Type',
    style: 'Interlocking Tall Display',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Viral Reels Titles, Event Posters, Streetwear & Album Art',
    description:
      'A sharp interlocking condensed typeface with dramatic angular ligatures (like the T-H and E-A locks) engineered for high-energy poster stacks and motion graphics.',
    features: ['Interlocking Letter Cuts', 'Dynamic Tight Kerning', 'Bold Vertical Density', 'Album & Poster Ready'],
    pairings: [
      { name: 'Oxblood Red', hex: '#8E0000' },
      { name: 'Almond Cream', hex: '#F7EADA' },
      { name: 'Matte Black', hex: '#090909' },
    ],
    sources: [
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=theadzan' },
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=theadzan' },
    ],
    licenseNote:
      'Theadzan is released by Almarkha Type as free for personal use only. Commercial or corporate usage requires a paid license from the official store.',
  },
  {
    name: 'SHAKE',
    src: '/tall-fonts/shake.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[34px] sm:h-[42px]',
    modalHeightClass: 'h-[74px] sm:h-[92px]',
    designer: 'Independent Foundry',
    style: 'Rounded Ultra-Heavy Condensed',
    license: 'Check Official Listing',
    licenseTone: 'demo',
    bestFor: 'Bold Red-Cream Posters, Reels Hooks, Music & Hype Edits',
    description:
      'A loud, rounded ultra-heavy condensed typeface with chunky horizontal bars and tight gaps that pop off saturated red, neon, or dark video backgrounds.',
    features: ['Ultra-Heavy Rounded Form', 'Bold Horizontal Cuts', 'Punchy Contrast Pop', 'Viral Hook Typography'],
    pairings: [
      { name: 'Signal Red', hex: '#EC1923' },
      { name: 'Off White', hex: '#F8F5EC' },
      { name: 'Void Black', hex: '#050505' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=shake+condensed+font' },
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=shake' },
    ],
    licenseNote:
      'Verify licensing directly on the official download page before using in commercial campaigns or client work.',
  },
  {
    name: 'MUSIQUE',
    src: '/tall-fonts/musique.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[34px] sm:h-[44px]',
    modalHeightClass: 'h-[80px] sm:h-[98px]',
    designer: 'Independent Foundry',
    style: 'Tall Music Poster Display',
    license: 'Check Official Listing',
    licenseTone: 'demo',
    bestFor: 'Concert Posters, Music Visualizers, DJ Covers & Edits',
    description:
      'A bold orange-era ultra-condensed display font with crisp hairline apertures and rhythmic tall proportions made for album artwork and beat-synced AE edits.',
    features: ['Hairline Inner Counters', 'Tall Rhythmic Spacing', 'Vinyl & Cover Ready', 'Beat-Sync Friendly'],
    pairings: [
      { name: 'Electric Orange', hex: '#FF4E00' },
      { name: 'Soft Stone', hex: '#E7E2D6' },
      { name: 'Graphite', hex: '#141414' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=musique+font' },
      { label: 'Find on 1001Fonts', url: 'https://www.1001fonts.com/search.html?searchTerm=musique' },
    ],
    licenseNote:
      'Check the foundry’s official terms before publishing commercial designs or monetized media using this typeface.',
  },
  {
    name: 'THROWS',
    src: '/tall-fonts/throws.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[32px] sm:h-[40px]',
    modalHeightClass: 'h-[70px] sm:h-[88px]',
    designer: 'Independent Foundry',
    style: 'Impact Tall Condensed Sans',
    license: 'Check Official Listing',
    licenseTone: 'demo',
    bestFor: 'Sports Highlights, YouTube Thumbnails, Apparel & Headlines',
    description:
      'A clean, forceful condensed display sans with flat tops and dynamic curved bowls — engineered to punch through bright orange, yellow, or cinematic dark scenes.',
    features: ['Crisp All-Caps Punch', 'Balanced Condensed Width', 'Thumbnail Optimized', 'Clean Motion Blur Look'],
    pairings: [
      { name: 'Flame Orange', hex: '#FE4C08' },
      { name: 'Bone White', hex: '#ECEAE0' },
      { name: 'Charcoal', hex: '#111111' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=throws+font' },
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=throws' },
    ],
    licenseNote:
      'Check the official archive or designer store to confirm personal vs. commercial licensing terms.',
  },
  {
    name: 'LONGRUN',
    src: '/tall-fonts/longrun.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[34px] sm:h-[42px]',
    modalHeightClass: 'h-[74px] sm:h-[92px]',
    designer: 'Funtype Co.',
    style: 'Modern Condensed Sans Serif',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Athletic Branding, Streetwear, Posters & Advertising',
    description:
      'A sleek ultra-condensed sans serif from Funtype Co. combining towering narrow letterforms with strong vertical strokes and sharp athletic energy.',
    features: ['Tall Narrow Proportions', 'High-Energy Athletic Cut', 'Dense Headline Lockups', 'Ad & Packaging Ready'],
    pairings: [
      { name: 'Acid Yellow', hex: '#FDF725' },
      { name: 'Crimson Red', hex: '#D72638' },
      { name: 'Pitch Black', hex: '#080808' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=longrun+font' },
      { label: 'Find on Fonts2u', url: 'https://fonts2u.com/search.html?q=longrun' },
    ],
    licenseNote:
      'Longrun by Funtype Co. is free for personal evaluation only. Commercial and corporate projects require purchasing a license from the foundry.',
  },
  {
    name: 'PROPORTION',
    src: '/tall-fonts/proportion.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[32px] sm:h-[40px]',
    modalHeightClass: 'h-[68px] sm:h-[86px]',
    designer: 'Independent Foundry',
    style: 'Extra-Condensed Brutalist Sans',
    license: 'Check Official Listing',
    licenseTone: 'demo',
    bestFor: 'Fashion Posters, Music Visuals, Editorial Covers & Decks',
    description:
      'A bold, narrow brutalist sans with razor-tight spacing and towering symmetry that looks effortlessly sharp on pastel lavender, plum, or dark obsidian layouts.',
    features: ['Razor-Tight Tracking', 'Symmetrical Brutalist Cut', 'Editorial Cover Balance', 'Bold Title Presence'],
    pairings: [
      { name: 'Soft Lavender', hex: '#DAA7FD' },
      { name: 'Deep Plum', hex: '#43052E' },
      { name: 'Pure White', hex: '#FFFFFF' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=proportion+condensed+font' },
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=proportion' },
    ],
    licenseNote:
      'Check the original foundry listing for full commercial licensing details before commercial distribution.',
  },
  {
    name: 'VOLD',
    src: '/tall-fonts/vold.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[32px] sm:h-[40px]',
    modalHeightClass: 'h-[72px] sm:h-[90px]',
    designer: 'Independent Foundry',
    style: 'Chunky Condensed Block Display',
    license: 'Check Official Listing',
    licenseTone: 'demo',
    bestFor: 'Tech Posters, Cobalt Branding, YouTube Banners & Reels',
    description:
      'A heavy geometric display typeface with subtly tapered bowls and thick block counters that shine in high-contrast cobalt blue and cream combinations.',
    features: ['Bold Block Counters', 'Subtle Tapered Stems', 'High-Contrast Pop', 'Modern Banner Weight'],
    pairings: [
      { name: 'Cobalt Blue', hex: '#002EAA' },
      { name: 'Soft Cream', hex: '#FFFFE4' },
      { name: 'Midnight', hex: '#060A18' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=vold+font' },
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=vold' },
    ],
    licenseNote:
      'Verify personal vs. commercial usage terms on the creator’s official download page.',
  },
  {
    name: 'FICTION',
    src: '/tall-fonts/fiction.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[32px] sm:h-[40px]',
    modalHeightClass: 'h-[72px] sm:h-[90px]',
    designer: 'Independent Foundry',
    style: 'Tall Stencil-Cut Condensed Sans',
    license: 'Check Official Listing',
    licenseTone: 'demo',
    bestFor: 'Editorial Campaigns, Book Covers, Film Titles & Streetwear',
    description:
      'A crisp ultra-condensed display font accented by fine diagonal hairline splits that add unmistakable editorial character without sacrificing punch.',
    features: ['Diagonal Hairline Cut', 'Tall Poster Silhouette', 'Editorial & Film Feel', 'Clean Contrast Readability'],
    pairings: [
      { name: 'Emerald Green', hex: '#099558' },
      { name: 'Warm Cream', hex: '#FFFCE0' },
      { name: 'Deep Pine', hex: '#042A1B' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=fiction+condensed+font' },
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=fiction' },
    ],
    licenseNote:
      'Verify the specific commercial license terms directly with the font creator or official archive.',
  },
  {
    name: 'TILLROW',
    src: '/tall-fonts/tillrow.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[30px] sm:h-[38px]',
    modalHeightClass: 'h-[62px] sm:h-[78px]',
    designer: 'buildinteractive',
    style: 'Condensed Americana Display',
    license: 'Commercial License (Marketplace)',
    licenseTone: 'paid',
    bestFor: 'Heritage Branding, Posters, Apparel & Vintage Titles',
    description:
      'A tall condensed Americana display typeface blending subtle flared terminals with strong vertical proportions — clean enough for modern edits, classic enough for apparel.',
    features: ['Flared Vintage Terminals', 'Condensed Americana Vibe', 'Apparel & Emblem Ready', 'Crisp All-Caps Clarity'],
    pairings: [
      { name: 'Forest Green', hex: '#1B4524' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Brass Gold', hex: '#C8A96A' },
    ],
    sources: [
      { label: 'Find on Envato Elements', url: 'https://elements.envato.com/fonts/tillrow' },
    ],
    licenseNote:
      'Tillrow by buildinteractive is a commercial typeface distributed via Envato Elements and authorized marketplaces.',
  },
  {
    name: 'RUNDOWN',
    src: '/tall-fonts/rundown.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[28px] sm:h-[36px]',
    modalHeightClass: 'h-[58px] sm:h-[74px]',
    designer: 'Funtype Co.',
    style: 'Bold Ultra-Condensed Sans',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Documentary Titles, News Graphics, Posters & Thumbnails',
    description:
      'A confident, heavy-weight condensed sans from Funtype Co. built for crisp editorial authority, punchy documentary lower-thirds, and slate-minimalist graphics.',
    features: ['Editorial News Weight', 'Heavy Narrow Rhythm', 'Lower-Third Friendly', 'Clean Documentary Tone'],
    pairings: [
      { name: 'Slate Blue', hex: '#425966' },
      { name: 'Ivory Cream', hex: '#FAF5E4' },
      { name: 'Deep Navy', hex: '#0F172A' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=rundown+font' },
      { label: 'Find on Fonts2u', url: 'https://fonts2u.com/search.html?q=rundown' },
    ],
    licenseNote:
      'Rundown by Funtype Co. is free for personal use only. Commercial or corporate usage requires a paid license directly from Funtype Foundry.',
  },
  {
    name: 'OVERTALE',
    src: '/tall-fonts/overtale.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[32px] sm:h-[40px]',
    modalHeightClass: 'h-[70px] sm:h-[88px]',
    designer: 'Limitype',
    style: 'Bold Rounded Condensed Display',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Creator Branding, Gaming/Tech Posters, Reels & Packaging',
    description:
      'A bold, ultra-condensed display font from Limitype featuring tight narrow letterforms, smooth rounded outer corners, and unstoppable visual energy.',
    features: ['Rounded Outer Corners', 'Bold Narrow Letterforms', 'High-Energy Creator Style', 'Packaging & Title Ready'],
    pairings: [
      { name: 'Electric Cyan', hex: '#01B3E4' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Deep Slate', hex: '#0A1929' },
    ],
    sources: [
      { label: 'Find on 1001Fonts', url: 'https://www.1001fonts.com/search.html?searchTerm=overtale' },
      { label: 'Find on Craftwork', url: 'https://craftwork.design/?s=overtale' },
    ],
    licenseNote:
      'Overtale by Limitype offers a trial demo for personal testing. Commercial branding, logos, and client projects require a commercial license from Limitype.',
  },
  {
    name: 'LORVIA',
    src: '/tall-fonts/lorvia.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[31px] sm:h-[39px]',
    modalHeightClass: 'h-[66px] sm:h-[84px]',
    designer: 'Saeful Maarif (StepType)',
    style: 'Bold Condensed Display Sans',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Product Posters, Editorial Branding, Merchandise & Thumbnails',
    description:
      'A chunky, punchy condensed display typeface from StepType built for confident bold headlines, amber-warm packaging, and energetic social video titles.',
    features: ['Chunky Block Density', 'Clean Flat Terminals', 'Bold Poster Readability', 'Merch & Thumbnail Ready'],
    pairings: [
      { name: 'Amber Orange', hex: '#F69A17' },
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Obsidian', hex: '#0B0F17' },
    ],
    sources: [
      { label: 'Find on iFonts', url: 'https://ifonts.xyz/?s=lorvia' },
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=lorvia' },
    ],
    licenseNote:
      'Lorvia by Saeful Maarif (StepType) is a personal-use demo font. Commercial branding, merchandise, and client work require purchasing a commercial license.',
  },
  {
    name: 'Fokus',
    src: '/tall-fonts/fokus.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[34px] sm:h-[42px]',
    modalHeightClass: 'h-[78px] sm:h-[96px]',
    designer: 'HipFonts',
    style: 'Tall Condensed Sans Serif',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Minimalist Posters, Reels Captions, Branding & Editorial',
    description:
      'A sleek, narrow sans serif by HipFonts featuring tall clean verticals and sharp modern rhythm — built for high-contrast editorial posters and crisp video titles.',
    features: ['Clean Tall Verticals', 'Sharp Modern Contrast', 'Minimal Headline Rhythm', 'Branding & Reel Ready'],
    pairings: [
      { name: 'Crimson Red', hex: '#8E0000' },
      { name: 'Soft Cream', hex: '#F7EADA' },
      { name: 'Cream Yellow', hex: '#FFF0B8' },
    ],
    sources: [
      { label: 'Find on Pixelbuddha', url: 'https://pixelbuddha.net/search?q=fokus' },
      { label: 'Find on Creative Fabrica', url: 'https://www.creativefabrica.com/search/?query=fokus+font' },
    ],
    licenseNote:
      'Fokus by HipFonts is free for personal non-commercial use. Commercial projects require a paid license via Pixelbuddha or Creative Fabrica.',
  },
  {
    name: 'Nordin',
    src: '/tall-fonts/nordin.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[34px] sm:h-[42px]',
    modalHeightClass: 'h-[76px] sm:h-[94px]',
    designer: 'Craft Supply Co.',
    style: 'Vintage Condensed Display Sans',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Cinematic Titles, Apparel, Vintage Posters & YouTube Covers',
    description:
      'A distinctive condensed sans by Craft Supply Co. with gracefully angled N strokes and tall crisp bowls that add instant cinematic character to posters and titles.',
    features: ['Signature Angled N', 'Tall Vintage Cuts', 'Balanced Open Bowls', 'Cinematic Title Ready'],
    pairings: [
      { name: 'Deep Crimson', hex: '#8E0000' },
      { name: 'Warm Cream', hex: '#F7EADA' },
      { name: 'Obsidian', hex: '#0B0F17' },
    ],
    sources: [
      { label: 'Find on DaFont', url: 'https://www.dafont.com/search.php?q=nordin' },
      { label: 'Find on Fontspring', url: 'https://www.fontspring.com/search?q=nordin' },
    ],
    licenseNote:
      'Nordin by Craft Supply Co. is free for personal evaluation only. Commercial usage requires purchasing a license via Fontspring or Envato Elements.',
  },
  {
    name: 'Glinken',
    src: '/tall-fonts/glinken.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[34px] sm:h-[42px]',
    modalHeightClass: 'h-[76px] sm:h-[94px]',
    designer: 'A Sidiq (Typeformers)',
    style: 'Modern Condensed Display Sans',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Sports Headlines, Posters, Packaging & Creator Titles',
    description:
      'A muscular, modern condensed typeface from Typeformers with thick rounded verticals and bold lowercase presence built to pop cleanly on bold edits.',
    features: ['Strong Lowercase Impact', 'Bold Rounded Terminals', 'Tight Compact Fit', 'Poster & Edit Ready'],
    pairings: [
      { name: 'Garnet Red', hex: '#8E0000' },
      { name: 'Soft Sand', hex: '#F7EADA' },
      { name: 'Cream Yellow', hex: '#FFF0B8' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=glinken' },
      { label: 'Find on 1001Fonts', url: 'https://www.1001fonts.com/search.html?searchTerm=glinken' },
    ],
    licenseNote:
      'Glinken by A Sidiq (Typeformers) is free for personal use only. Commercial branding or client work requires purchasing the full version.',
  },
  {
    name: 'Hornset',
    src: '/tall-fonts/hornset.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[34px] sm:h-[42px]',
    modalHeightClass: 'h-[76px] sm:h-[94px]',
    designer: 'pekotype',
    style: 'Sleek Ultra-Condensed Sans',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Documentary Titles, Luxury Reels, Posters & Banners',
    description:
      'An ultra-sleek condensed sans from pekotype pairing crisp architectural verticals with smooth diagonal motion in the N, R, and S.',
    features: ['Sleek Architectural Stems', 'Tall Minimal Geometry', 'Diagonal Motion Flair', 'Reel & Banner Ready'],
    pairings: [
      { name: 'Oxblood Red', hex: '#8E0000' },
      { name: 'Ivory Cream', hex: '#F7EADA' },
      { name: 'Matte Black', hex: '#0A0A0A' },
    ],
    sources: [
      { label: 'Find on 1001Fonts', url: 'https://www.1001fonts.com/search.html?searchTerm=hornset' },
      { label: 'Find on Envato', url: 'https://elements.envato.com/fonts/hornset' },
    ],
    licenseNote:
      'Hornset by pekotype is free for personal use only. Commercial and corporate usage requires purchasing the full version.',
  },
  {
    name: 'Nebraska',
    src: '/tall-fonts/nebraska.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[32px] sm:h-[40px]',
    modalHeightClass: 'h-[72px] sm:h-[90px]',
    designer: 'Nathan Dawdy',
    style: 'Heavy Bold Condensed Display',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Sports Posters, Merch, YouTube Thumbnails & Impact Titles',
    description:
      'A chunky, unmistakable heavy condensed display typeface loaded with raw vintage weight and subtle slanted edge cuts for maximum headline punch.',
    features: ['Raw Heavy Weight', 'Subtle Tapered Cuts', 'Sports & Merch Classic', 'Thumbnail Powerhouse'],
    pairings: [
      { name: 'Crimson Red', hex: '#8E0000' },
      { name: 'Warm Cream', hex: '#F7EADA' },
      { name: 'Charcoal', hex: '#141414' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=nebraska+font' },
      { label: 'Find on 1001Fonts', url: 'https://www.1001fonts.com/search.html?searchTerm=nebraska' },
    ],
    licenseNote:
      'Nebraska is typically distributed free for personal use only. Verify or purchase a commercial license from the foundry before client work.',
  },
  {
    name: 'THUMAN',
    src: '/tall-fonts/thuman.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[32px] sm:h-[40px]',
    modalHeightClass: 'h-[72px] sm:h-[90px]',
    designer: 'Arman Maulana (Curated Type)',
    style: 'Tall Rounded Block Display',
    license: 'Commercial License',
    licenseTone: 'paid',
    bestFor: 'Editorial Posters, Album Art, Streetwear & Kinetic Reels',
    description:
      'A sleek tall condensed display font from Curated Type & Co. with smooth geometric arches and subtle flat-top precision ideal for modern motion titles.',
    features: ['Curved Bottom Precision', 'Flat-Top Symmetry', 'Dense Editorial Look', 'Album & Reel Ready'],
    pairings: [
      { name: 'Velvet Crimson', hex: '#8E0000' },
      { name: 'Cream Yellow', hex: '#FFF0B8' },
      { name: 'Ink Black', hex: '#0B0F17' },
    ],
    sources: [
      { label: 'Find on Curated Type', url: 'https://curatedtype.com/?s=thuman' },
      { label: 'Find on Envato', url: 'https://elements.envato.com/fonts/thuman' },
    ],
    licenseNote:
      'Thuman by Arman Maulana (Curated Type & Co.) requires a commercial desktop or broadcast license for business and client projects.',
  },
  {
    name: 'Banxors',
    src: '/tall-fonts/banxors.png',
    group: 'Tall Condensed Font',
    heightClass: 'h-[35px] sm:h-[44px]',
    modalHeightClass: 'h-[80px] sm:h-[98px]',
    designer: 'Imoodev / Panda Type',
    style: 'Tall Gothic Blackletter Display',
    license: 'Personal Demo (Commercial Paid)',
    licenseTone: 'demo',
    bestFor: 'Streetwear, Tattoo Brands, Music Covers & Dark Edits',
    description:
      'A fierce tall condensed blackletter display font with razor-sharp diamond spurs and dramatic vertical symmetry — instant attitude for dark streetwear and edits.',
    features: ['Tall Gothic Geometry', 'Razor Diamond Spurs', 'Streetwear Classic', 'Dark Reel Aesthetic'],
    pairings: [
      { name: 'Blood Crimson', hex: '#8E0000' },
      { name: 'Cream Parchment', hex: '#F7EADA' },
      { name: 'Void Black', hex: '#050505' },
    ],
    sources: [
      { label: 'Find on Befonts', url: 'https://befonts.com/?s=banxors' },
      { label: 'Find on MyFonts', url: 'https://www.myfonts.com/search?query=banxors' },
    ],
    licenseNote:
      'Banxors is free for personal demo use only. Commercial branding, apparel, and client projects require purchasing a license via MyFonts or Creative Market.',
  },
];

export const PremiumFontDetailModal: React.FC<{
  font: MarqueeFontItem | null;
  onClose: () => void;
}> = ({ font: selectedFont, onClose }) => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (selectedFont) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKey);
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [selectedFont, onClose]);

  const handleCopyHex = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex((prev) => (prev === hex ? null : prev)), 1400);
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {selectedFont && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-black/80"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl border border-slate-700/70 bg-slate-950 shadow-[0_25px_70px_rgba(0,0,0,0.9)] relative"
          >
            {/* Top Accent Hairline */}
            <div
              aria-hidden
              className={`h-[2px] w-full bg-gradient-to-r ${
                selectedFont.licenseTone === 'free'
                  ? 'from-emerald-500 via-teal-400 to-transparent'
                  : selectedFont.group === 'Tall Condensed Font'
                    ? 'from-[#FACC15] via-amber-400 to-transparent'
                    : 'from-[#D4FF33] via-emerald-400 to-transparent'
              }`}
            />

            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    {selectedFont.name}
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${
                      selectedFont.licenseTone === 'free'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                        : selectedFont.group === 'Tall Condensed Font'
                          ? 'bg-[#FACC15]/15 text-[#FACC15] border-[#FACC15]/35'
                          : 'bg-[#D4FF33]/15 text-[#D4FF33] border-[#D4FF33]/35'
                    }`}
                  >
                    {selectedFont.group}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  by <span className="text-slate-200">{selectedFont.designer}</span> · {selectedFont.style}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                aria-label="Close font details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6 space-y-5">
              {/* Showcase Stage */}
              <div
                className="relative min-h-[155px] sm:min-h-[185px] rounded-2xl border border-slate-800/80 bg-[#05070c] flex items-center justify-center px-6 py-8 overflow-hidden"
                style={{
                  backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                }}
              >
                <div
                  aria-hidden
                  className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,_transparent_42%,_rgba(5,7,12,0.85)_100%)]"
                />
                <img
                  src={selectedFont.src}
                  alt={`${selectedFont.name} specimen`}
                  draggable={false}
                  style={{
                    filter:
                      selectedFont.group === 'Tall Condensed Font'
                        ? 'url(#tint-cream-yellow)'
                        : 'url(#tint-light-green)',
                  }}
                  className={`relative z-10 ${selectedFont.modalHeightClass} w-auto max-w-full object-contain select-none pointer-events-none`}
                />
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {selectedFont.description}
              </p>

              {/* Specs Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/80">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Designer / Foundry</div>
                  <div className="text-xs font-bold text-white mt-0.5">{selectedFont.designer}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/80">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Classification</div>
                  <div className="text-xs font-bold text-white mt-0.5">{selectedFont.style}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/80">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">License</div>
                  <div
                    className={`text-xs font-bold mt-0.5 ${
                      selectedFont.licenseTone === 'free' ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {selectedFont.license}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/80">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Best For</div>
                  <div className="text-xs font-bold text-white mt-0.5">{selectedFont.bestFor}</div>
                </div>
              </div>

              {/* Signature Highlights */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Signature Features</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedFont.features.map((feat) => (
                    <span
                      key={feat}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>

              {/* Recommended Brand Colors */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-white">Recommended Brand Colors (Click to Copy)</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {selectedFont.pairings.map((swatch) => {
                    const isCopied = copiedHex === swatch.hex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => handleCopyHex(swatch.hex)}
                        className="p-2.5 sm:p-2 rounded-xl bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 flex items-center gap-2.5 transition-colors cursor-pointer text-left"
                      >
                        <span
                          className="w-6 h-6 rounded-lg border border-white/15 shrink-0"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-semibold text-slate-200 truncate">{swatch.name}</div>
                          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                            {isCopied ? (
                              <span className="text-emerald-400 inline-flex items-center gap-0.5">
                                <Check className="w-2.5 h-2.5" /> Copied
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1">
                                {swatch.hex} <Copy className="w-2.5 h-2.5 opacity-60" />
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Licensing Notice */}
              <div
                className={`p-3.5 rounded-2xl border flex items-start gap-2.5 ${
                  selectedFont.licenseTone === 'free'
                    ? 'bg-emerald-500/10 border-emerald-500/25'
                    : 'bg-amber-500/10 border-amber-500/25'
                }`}
              >
                {selectedFont.licenseTone === 'free' ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                )}
                <p
                  className={`text-[11px] sm:text-xs leading-relaxed ${
                    selectedFont.licenseTone === 'free' ? 'text-emerald-100/90' : 'text-amber-100/90'
                  }`}
                >
                  {selectedFont.licenseNote}
                </p>
              </div>

              {/* Official Source Links */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
                {selectedFont.sources.map((src, idx) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex-1 min-w-0 sm:min-w-[170px] h-11 sm:h-10 px-4 rounded-xl border text-xs sm:text-[13px] font-bold flex items-center justify-center gap-2 transition-colors ${
                      idx === 0
                        ? 'bg-red-600 hover:bg-red-500 border-red-500 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200 hover:text-white'
                    }`}
                  >
                    <span>{src.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export const PremiumLogoMarquee: React.FC = () => {
  const [selectedFont, setSelectedFont] = useState<MarqueeFontItem | null>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);

  // Scroll-reactive GPU marquee engine (both rows respond to scroll direction & velocity — zero restarts)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const r1 = row1Ref.current;
    const r2 = row2Ref.current;
    if (!r1 || !r2) return;

    let half1 = r1.scrollWidth / 2;
    let half2 = r2.scrollWidth / 2;

    const measure = () => {
      if (row1Ref.current) half1 = row1Ref.current.scrollWidth / 2;
      if (row2Ref.current) half2 = row2Ref.current.scrollWidth / 2;
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) {
      ro.observe(r1);
      ro.observe(r2);
    }

    // Initial idle drift: Row 1 glides Right→Left (-1), Row 2 glides Left→Right (+1)
    let dir1 = -1;
    let dir2 = 1;
    const baseSpeed1 = 44; // px/sec
    const baseSpeed2 = 42; // px/sec

    let vel1 = baseSpeed1 * dir1;
    let vel2 = baseSpeed2 * dir2;
    let offset1 = 0;
    let offset2 = 0;
    let scrollBoost = 0;
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let rafId = 0;

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      if (Math.abs(dy) < 0.5) return;

      // Keep BOTH lines in OPPOSITE directions at all times:
      // Scroll DOWN -> Row 1 goes Right→Left (-1), Row 2 goes Left→Right (+1) [original directions!]
      // Scroll UP   -> both reverse smoothly (Row 1 Left→Right +1, Row 2 Right→Left -1)
      const sign = dy > 0 ? 1 : -1;
      dir1 = -sign;
      dir2 = sign;

      // Smooth velocity surge proportional to scroll speed (clamped so it never looks chaotic)
      const kick = Math.max(-520, Math.min(520, dy * 6.5));
      scrollBoost = scrollBoost * 0.45 + kick * 0.55;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Smoothly decay scroll boost back to calm continuous opposite glide
      scrollBoost *= Math.exp(-5.5 * dt);
      if (Math.abs(scrollBoost) < 0.2) scrollBoost = 0;

      // Apply opposite boost so lines always move counter to each other
      const targetVel1 = baseSpeed1 * dir1 - scrollBoost * 1.1;
      const targetVel2 = baseSpeed2 * dir2 + scrollBoost * 0.9;

      const smooth = 1 - Math.exp(-8.5 * dt);
      vel1 += (targetVel1 - vel1) * smooth;
      vel2 += (targetVel2 - vel2) * smooth;

      if (half1 > 0) {
        offset1 += vel1 * dt;
        while (offset1 <= -half1) offset1 += half1;
        while (offset1 > 0) offset1 -= half1;
        r1.style.transform = `translate3d(${offset1}px, 0, 0)`;
      }

      if (half2 > 0) {
        offset2 += vel2 * dt;
        while (offset2 <= -half2) offset2 += half2;
        while (offset2 > 0) offset2 -= half2;
        r2.style.transform = `translate3d(${offset2}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      if (ro) ro.disconnect();
    };
  }, []);

  const renderTrack = (
    items: MarqueeFontItem[],
    copyKey: string,
    tintFilterId: 'tint-light-green' | 'tint-cream-yellow',
    diamondClass: string,
    ariaHidden?: boolean
  ) => (
    <div
      key={copyKey}
      aria-hidden={ariaHidden}
      className="flex items-center shrink-0"
    >
      {items.map((item, idx) => (
        <div
          key={`${copyKey}-${item.name}-${idx}`}
          className="flex items-center shrink-0"
        >
          <button
            type="button"
            tabIndex={ariaHidden ? -1 : 0}
            onClick={() => setSelectedFont(item)}
            className="flex items-center px-7 sm:px-11 py-1 transition-opacity duration-200 opacity-90 hover:opacity-100 cursor-pointer focus:outline-none"
            title={`Click to view ${item.name} details`}
          >
            <img
              src={item.src}
              alt={ariaHidden ? '' : `${item.name} ${item.group.toLowerCase()}`}
              draggable={false}
              loading="eager"
              decoding="async"
              style={{ filter: `url(#${tintFilterId})` }}
              className={`${item.heightClass} w-auto object-contain select-none pointer-events-none`}
            />
          </button>

          <span
            aria-hidden
            className={`w-1.5 h-1.5 rotate-45 shrink-0 ${diamondClass}`}
          />
        </div>
      ))}
    </div>
  );

  // 11 distinct logo fonts per half keeps even 4K ultra-wide screens completely gap-free
  const logoRowHalf = PREMIUM_LOGO_FONTS;

  const maskStyle: React.CSSProperties = {
    maskImage: 'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
    WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
  };

  return (
    <>
      {/* Exact-HEX SVG alpha-preserving tint filters for Row 1 (Acid Volt #D4FF33) & Row 2 (Caption Yellow #FACC15) */}
      <svg aria-hidden width="0" height="0" className="absolute pointer-events-none" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
        <defs>
          {/* #D4FF33 — Acid Volt (212, 255, 51) */}
          <filter id="tint-light-green" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="0.831 0 0 0 0  0 1 0 0 0  0 0 0.200 0 0  0 0 0 1 0"
            />
          </filter>
          {/* #FACC15 — Caption Yellow (250, 204, 21) */}
          <filter id="tint-cream-yellow" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="0.980 0 0 0 0  0 0.800 0 0 0  0 0 0.082 0 0  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      <div className="w-full px-4 sm:px-6 lg:px-[2cm] space-y-2.5 sm:space-y-3.5">
        {/* Row 1: Right → Left — Luxury Logo Serif Fonts (Acid Volt #D4FF33) */}
        <div
          className="relative py-2.5 sm:py-3 overflow-hidden flex items-center"
          style={maskStyle}
        >
          <div ref={row1Ref} className="flex items-center w-max will-change-transform">
            {renderTrack(logoRowHalf, 'logo-a', 'tint-light-green', 'bg-[#D4FF33]/55')}
            {renderTrack(logoRowHalf, 'logo-b', 'tint-light-green', 'bg-[#D4FF33]/55', true)}
          </div>
        </div>

        {/* Row 2: Left → Right — Tall Condensed Display Fonts (Caption Yellow #FACC15) */}
        <div
          className="relative py-2.5 sm:py-3 overflow-hidden flex items-center"
          style={maskStyle}
        >
          <div ref={row2Ref} className="flex items-center w-max will-change-transform">
            {renderTrack(TALL_CONDENSED_FONTS, 'tall-a', 'tint-cream-yellow', 'bg-[#FACC15]/55')}
            {renderTrack(TALL_CONDENSED_FONTS, 'tall-b', 'tint-cream-yellow', 'bg-[#FACC15]/55', true)}
          </div>
        </div>
      </div>

      {/* Shared Font Detail Modal */}
      <PremiumFontDetailModal font={selectedFont} onClose={() => setSelectedFont(null)} />
    </>
  );
};
