import React, { useState, useMemo } from 'react';
import { FontItem } from '../types/font';
import { loadFontFace, formatFileSize } from '../utils/fontLoader';
import { Sparkles, Shuffle, Layers, Layout, Copy, Check, Type } from 'lucide-react';
import { CustomDropdown, DropdownOption } from './CustomDropdown';

interface FontPairingProps {
  fonts: FontItem[];
}

export const FontPairing: React.FC<FontPairingProps> = ({ fonts = [] }) => {
  const fallbackHeading: FontItem = useMemo(() => fonts[0] || {
    id: 'default-heading',
    name: 'Standard Heading Font',
    fileName: 'heading.ttf',
    format: 'ttf',
    category: 'Display & Headline',
    tags: [],
    weight: 700,
    style: 'normal',
    sizeBytes: 50000,
    url: '/fonts/heading.ttf'
  }, [fonts]);

  const fallbackBody: FontItem = useMemo(() => fonts[1] || fonts[0] || {
    id: 'default-body',
    name: 'Standard Body Font',
    fileName: 'body.ttf',
    format: 'ttf',
    category: 'Sans-Serif & Modern',
    tags: [],
    weight: 400,
    style: 'normal',
    sizeBytes: 45000,
    url: '/fonts/body.ttf'
  }, [fonts]);

  // Category state for Heading and Body font filters
  const [headingCategory, setHeadingCategory] = useState<string>('All');
  const [bodyCategory, setBodyCategory] = useState<string>('All');

  // Filtered fonts based on chosen category (defaults to all fonts!)
  const filteredHeadings = useMemo(() => {
    if (headingCategory === 'All') return fonts;
    return fonts.filter(f => f.category === headingCategory);
  }, [fonts, headingCategory]);

  const filteredBodies = useMemo(() => {
    if (bodyCategory === 'All') return fonts;
    return fonts.filter(f => f.category === bodyCategory);
  }, [fonts, bodyCategory]);

  // Extract all categories sorted by font count desc, then name asc
  const categoryOptions: DropdownOption[] = useMemo(() => {
    const counts: Record<string, number> = {};
    fonts.forEach(f => {
      counts[f.category] = (counts[f.category] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
    );
    return [
      { value: 'All', label: 'All Categories', sublabel: `${fonts.length} fonts` },
      ...sorted.map(([name, count]) => ({
        value: name,
        label: name,
        sublabel: `${count} ${count === 1 ? 'font' : 'fonts'}`
      }))
    ];
  }, [fonts]);

  // Selected fonts
  const [selectedHeadingId, setSelectedHeadingId] = useState<string>(() => fonts[0]?.id || fallbackHeading.id);
  const [selectedBodyId, setSelectedBodyId] = useState<string>(() => fonts[1]?.id || fonts[0]?.id || fallbackBody.id);
  const [copiedCSS, setCopiedCSS] = useState(false);

  const headingFont = fonts.find(f => f.id === selectedHeadingId) || fallbackHeading;
  const bodyFont = fonts.find(f => f.id === selectedBodyId) || fallbackBody;

  const headingFamily = useMemo(() => {
    if (!headingFont || !headingFont.url) return 'sans-serif';
    try {
      return loadFontFace(headingFont);
    } catch {
      return 'sans-serif';
    }
  }, [headingFont]);

  const bodyFamily = useMemo(() => {
    if (!bodyFont || !bodyFont.url) return 'sans-serif';
    try {
      return loadFontFace(bodyFont);
    } catch {
      return 'sans-serif';
    }
  }, [bodyFont]);

  const [headingText, setHeadingText] = useState("AVENGERS ASSEMBLE: EARTH'S MIGHTIEST HEROES");
  const [subheadingText, setSubheadingText] = useState("Iron Man, Captain America, Thor, Spider-Man, Doctor Strange & The Guardians of the Galaxy.");
  const [bodyText, setBodyText] = useState("Test how heading and body fonts look together on a real website layout. Choose any pair from 1,900+ web fonts in the studio.");

  const headingOptions: DropdownOption[] = useMemo(() => {
    return filteredHeadings.map(f => ({
      value: f.id,
      label: f.name,
      sublabel: `${f.category} (.${f.format})`
    }));
  }, [filteredHeadings]);

  const bodyOptions: DropdownOption[] = useMemo(() => {
    return filteredBodies.map(f => ({
      value: f.id,
      label: f.name,
      sublabel: `${f.category} (.${f.format})`
    }));
  }, [filteredBodies]);

  const shufflePair = () => {
    const randomHeading = fonts[Math.floor(Math.random() * fonts.length)];
    const randomBody = fonts[Math.floor(Math.random() * fonts.length)];
    if (randomHeading) setSelectedHeadingId(randomHeading.id);
    if (randomBody) setSelectedBodyId(randomBody.id);
  };

  const handleCopyPairCSS = () => {
    const code = `/* 1. Heading Font */
@font-face {
  font-family: '${headingFont.name}';
  src: url('${headingFont.url}') format('${headingFont.format}');
  font-display: swap;
}

/* 2. Body Font */
@font-face {
  font-family: '${bodyFont.name}';
  src: url('${bodyFont.url}') format('${bodyFont.format}');
  font-display: swap;
}

/* Usage */
.heading-font { font-family: '${headingFont.name}', sans-serif; }
.body-font { font-family: '${bodyFont.name}', sans-serif; }`;

    navigator.clipboard.writeText(code);
    setCopiedCSS(true);
    setTimeout(() => setCopiedCSS(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fadeIn min-h-[70vh] relative z-10">
      
      {/* Title & Controls Header */}
      <div className="rounded-2xl p-5 border border-slate-700/50 flex flex-wrap items-center justify-between gap-4 shadow-2xl bg-slate-950/40 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-red-500" />
            <h2 className="text-xl font-extrabold text-white font-mono flex items-center gap-2 flex-wrap">
              <span>Font Combinations Studio</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-red-600/20 text-red-400 border border-red-500/30 font-bold">
                All {fonts.length} Fonts Available
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Mix and match any of the {fonts.length} web fonts for your website headlines and body typography.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyPairCSS}
            className="px-3.5 py-2 rounded-xl bg-slate-950/50 hover:bg-slate-900/60 border border-slate-700/60 text-slate-300 hover:text-white text-xs font-semibold font-mono flex items-center gap-1.5 transition-all active:scale-95 shadow-sm cursor-pointer"
          >
            {copiedCSS ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-red-400" />}
            <span>{copiedCSS ? 'Pair CSS Copied!' : 'Copy Pair CSS'}</span>
          </button>

          <button
            onClick={shufflePair}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-red-600/20 transition-all active:scale-95 font-mono"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Random Pair</span>
          </button>
        </div>
      </div>

      {/* Selected Pair Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 relative z-30">
        
        {/* Heading Font Column */}
        <div className="p-5 sm:p-6 rounded-2xl bg-slate-950/40 border border-slate-700/50 backdrop-blur-md space-y-3.5 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">Heading Font</span>
            </div>
            <span className="text-[11px] font-mono text-red-400 font-bold uppercase">.{headingFont?.format}</span>
          </div>

          <CustomDropdown
            labelPrefix="Category:"
            options={categoryOptions}
            value={headingCategory}
            onChange={(val) => setHeadingCategory(val)}
            searchable={true}
            searchPlaceholder="Search category..."
            itemLabel="categories"
            className="w-full"
          />

          <CustomDropdown
            options={headingOptions}
            value={headingFont?.id}
            onChange={(val) => setSelectedHeadingId(val)}
            searchable={true}
            className="w-full"
          />

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono pt-1">
            <span>Category: <strong className="text-white">{headingFont?.category}</strong></span>
            <span>Size: <strong className="text-red-400">{formatFileSize(headingFont?.sizeBytes)}</strong></span>
          </div>
        </div>

        {/* Body Font Column */}
        <div className="p-5 sm:p-6 rounded-2xl bg-slate-950/40 border border-slate-700/50 backdrop-blur-md space-y-3.5 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">Body Font</span>
            </div>
            <span className="text-[11px] font-mono text-amber-400 font-bold uppercase">.{bodyFont?.format}</span>
          </div>

          <CustomDropdown
            labelPrefix="Category:"
            options={categoryOptions}
            value={bodyCategory}
            onChange={(val) => setBodyCategory(val)}
            searchable={true}
            searchPlaceholder="Search category..."
            itemLabel="categories"
            className="w-full"
          />

          <CustomDropdown
            options={bodyOptions}
            value={bodyFont?.id}
            onChange={(val) => setSelectedBodyId(val)}
            searchable={true}
            className="w-full"
          />

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono pt-1">
            <span>Category: <strong className="text-white">{bodyFont?.category}</strong></span>
            <span>Size: <strong className="text-amber-400">{formatFileSize(bodyFont?.sizeBytes)}</strong></span>
          </div>
        </div>

      </div>

      {/* Live Mockup Website Preview Box */}
      <div className="rounded-3xl p-6 sm:p-8 border border-slate-700/50 shadow-2xl space-y-6 bg-slate-950/30 backdrop-blur-xl relative z-10">
        
        {/* Mockup Top Navigation Bar */}
        <div className="flex items-center justify-between pb-5 border-b border-slate-800/80">
          <span 
            className="text-base sm:text-lg font-black tracking-wider text-white"
            style={{ fontFamily: `"${headingFamily}", sans-serif` }}
          >
            FONT STUDIO
          </span>

          <div 
            className="hidden sm:flex items-center gap-5 text-xs text-slate-300 font-medium"
            style={{ fontFamily: `"${bodyFamily}", sans-serif` }}
          >
            <span>Products</span>
            <span>Showcase</span>
            <span>Typography</span>
            <span>Contact</span>
          </div>
        </div>

        {/* Mockup Hero Banner Section */}
        <div className="space-y-3.5 max-w-3xl py-2">
          <div className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 font-mono">
            ✨ LIVE WEBSITE PREVIEW ({headingFont?.name} + {bodyFont?.name})
          </div>

          <h1 
            className="text-2xl sm:text-4xl font-extrabold text-white leading-tight"
            style={{ fontFamily: `"${headingFamily}", sans-serif` }}
          >
            {headingText}
          </h1>

          <p 
            className="text-sm sm:text-base text-slate-300 font-light leading-relaxed"
            style={{ fontFamily: `"${bodyFamily}", sans-serif` }}
          >
            {subheadingText}
          </p>

          <p 
            className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed pt-1"
            style={{ fontFamily: `"${bodyFamily}", sans-serif` }}
          >
            {bodyText}
          </p>
        </div>

        {/* Editable Mockup Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-800/80">
          <div className="space-y-1">
            <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Edit Headline Text</label>
            <input
              type="text"
              value={headingText}
              onChange={(e) => setHeadingText(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-950/50 border border-slate-800/80 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/60 font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Edit Subtitle Text</label>
            <input
              type="text"
              value={subheadingText}
              onChange={(e) => setSubheadingText(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-950/50 border border-slate-800/80 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500/60 font-mono"
            />
          </div>
        </div>

        {/* Mockup Action Buttons */}
        <div className="pt-3 flex flex-wrap items-center gap-3">
          <button 
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md shadow-red-600/20 active:scale-95 transition-all"
            style={{ fontFamily: `"${headingFamily}", sans-serif` }}
          >
            GET STARTED
          </button>
          
          <button 
            className="px-5 py-2.5 rounded-xl bg-slate-900/60 border border-slate-700/60 text-white font-medium text-xs active:scale-95 transition-all"
            style={{ fontFamily: `"${bodyFamily}", sans-serif` }}
          >
            Learn More
          </button>
        </div>

      </div>

    </div>
  );
};
