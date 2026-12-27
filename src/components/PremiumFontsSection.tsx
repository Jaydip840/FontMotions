import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Crown, ArrowUpRight, ArrowLeft, Search, X, Sparkles } from 'lucide-react';
import {
  PREMIUM_LOGO_FONTS,
  TALL_CONDENSED_FONTS,
  MarqueeFontItem,
  PremiumFontDetailModal,
} from './PremiumLogoMarquee';

type PremiumTab = 'all' | 'logo' | 'tall';

interface PremiumFontsSectionProps {
  onBackToCatalog: () => void;
}

export const PremiumFontsSection: React.FC<PremiumFontsSectionProps> = ({
  onBackToCatalog,
}) => {
  const [activeTab, setActiveTab] = useState<PremiumTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFont, setSelectedFont] = useState<MarqueeFontItem | null>(null);

  const filterList = (items: MarqueeFontItem[]) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.designer.toLowerCase().includes(q) ||
        item.style.toLowerCase().includes(q) ||
        item.bestFor.toLowerCase().includes(q)
    );
  };

  const filteredLogos = useMemo(
    () => (activeTab === 'tall' ? [] : filterList(PREMIUM_LOGO_FONTS)),
    [activeTab, searchQuery]
  );

  const filteredTall = useMemo(
    () => (activeTab === 'logo' ? [] : filterList(TALL_CONDENSED_FONTS)),
    [activeTab, searchQuery]
  );

  const totalMatches = filteredLogos.length + filteredTall.length;
  const totalCount = PREMIUM_LOGO_FONTS.length + TALL_CONDENSED_FONTS.length;

  const renderCard = (item: MarqueeFontItem) => {
    const isTall = item.group === 'Tall Condensed Font';
    const accentColor = isTall ? '#FACC15' : '#D4FF33';
    const filterId = isTall ? 'tint-cream-yellow' : 'tint-light-green';

    const licenseBadge =
      item.licenseTone === 'free'
        ? { label: 'OFL FREE', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35' }
        : item.licenseTone === 'paid'
          ? { label: 'PRO', cls: 'bg-red-500/15 text-red-300 border-red-500/35' }
          : { label: 'DEMO', cls: 'bg-slate-900 text-slate-300 border-slate-700/80' };

    return (
      <button
        key={`${item.group}-${item.name}`}
        type="button"
        onClick={() => setSelectedFont(item)}
        style={{
          contain: 'layout style paint',
          contentVisibility: 'auto',
          containIntrinsicSize: '216px',
        }}
        className="group relative rounded-2xl border border-slate-800/90 hover:border-slate-700 bg-slate-950/95 hover:bg-slate-900/95 p-3 flex flex-col gap-3 text-left overflow-hidden transition-colors duration-200 shadow-lg cursor-pointer"
      >
        {/* Subtle Top Accent Hairline (brightens on hover) */}
        <div
          aria-hidden
          className="absolute top-0 inset-x-0 h-[1.5px] opacity-40 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
          style={{
            background: `linear-gradient(90deg, ${accentColor}, transparent 80%)`,
          }}
        />

        {/* Recessed Specimen Viewport */}
        <div
          className="relative w-full h-[134px] rounded-xl bg-slate-950 border border-slate-800/70 flex items-center justify-center px-5 overflow-hidden"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
          }}
        >
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,_transparent_42%,_rgba(2,6,23,0.8)_100%)]"
          />

          {/* Top Corner Micro-Tags */}
          <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-950/90 border border-slate-800 text-[9px] font-mono font-bold uppercase tracking-wider text-slate-300">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: accentColor }}
              />
              {isTall ? 'Tall' : 'Logo'}
            </span>

            <span
              className={`px-1.5 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider border ${licenseBadge.cls}`}
            >
              {licenseBadge.label}
            </span>
          </div>

          {/* Razor-Sharp Tinted Font Artwork */}
          <img
            src={item.src}
            alt={`${item.name} ${item.group.toLowerCase()}`}
            draggable={false}
            loading="lazy"
            decoding="async"
            style={{ filter: `url(#${filterId})` }}
            className={`relative z-10 ${isTall ? 'max-h-[60px]' : 'max-h-[50px]'} w-auto max-w-[88%] object-contain select-none pointer-events-none transition-transform duration-200 group-hover:scale-[1.04]`}
          />
        </div>

        {/* Clean Footer Info Row */}
        <div className="px-1 pb-0.5 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-bold text-slate-100 group-hover:text-white tracking-tight truncate transition-colors">
              {item.name}
            </div>
            <div className="text-[11px] font-mono text-slate-400 truncate mt-0.5">
              {item.designer}
            </div>
          </div>

          <span
            aria-hidden
            className="w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-slate-900 border border-slate-800 text-slate-400 group-hover:bg-red-600 group-hover:border-red-500 group-hover:text-white flex items-center justify-center shrink-0 transition-colors duration-200"
          >
            <ArrowUpRight className="w-4 h-4 sm:w-3.5 sm:h-3.5 transition-transform duration-200 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]" />
          </span>
        </div>
      </button>
    );
  };

  return (
    <>
      {/* Inline SVG Tint Filters outside space-y wrapper so hero top spacing matches all other pages */}
      <svg aria-hidden width="0" height="0" className="absolute pointer-events-none" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
        <defs>
          <filter id="tint-light-green" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="0.831 0 0 0 0  0 1 0 0 0  0 0 0.200 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="tint-cream-yellow" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="0.980 0 0 0 0  0 0.800 0 0 0  0 0 0.082 0 0  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      <div className="w-full px-4 sm:px-6 lg:px-[2cm] py-8 sm:py-12 space-y-8 sm:space-y-10">

      {/* 1. HERO SECTION (Matching FAQPage Motion & Spacing) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center space-y-3 max-w-2xl mx-auto"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/40 border border-red-500/30 text-xs font-mono font-bold text-red-300 uppercase tracking-widest shadow-sm">
          <Crown className="w-3.5 h-3.5 text-[#D4FF33]" />
          <span>Premium Collection</span>
        </div>

        <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-black tracking-wide uppercase text-white leading-tight font-sans">
          PREMIUM <span className="bg-gradient-to-r from-[#D4FF33] via-amber-300 to-[#FACC15] bg-clip-text text-transparent">FONTS</span>
        </h1>

        <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed max-w-xl mx-auto">
          Curated showcase of <strong className="text-white">{PREMIUM_LOGO_FONTS.length} Luxury Logo</strong> &amp; <strong className="text-white">{TALL_CONDENSED_FONTS.length} Tall Condensed</strong> display typefaces — click any font card for foundry details, license info, color pairings &amp; official links.
        </p>
      </motion.div>

      {/* 2. CONTROLS TOOLBAR */}
      <div className="rounded-2xl p-3 sm:p-4 border border-slate-800/90 bg-slate-950/95 shadow-xl relative overflow-hidden">
        <div
          aria-hidden
          className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-[#D4FF33] via-red-500 to-[#FACC15] opacity-75 pointer-events-none"
        />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Left: Back Button + Filter Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full lg:w-auto">
            <button
              type="button"
              onClick={onBackToCatalog}
              className="h-10 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Fonts</span>
            </button>

            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none p-1 rounded-xl bg-slate-900/90 border border-slate-800 w-full sm:w-auto shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className={`h-8 px-3.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === 'all' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                All ({totalCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('logo')}
                className={`h-8 px-3.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  activeTab === 'logo'
                    ? 'bg-[#D4FF33]/20 text-[#D4FF33] border border-[#D4FF33]/40'
                    : 'text-slate-400 hover:text-[#D4FF33]'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4FF33]" />
                <span>Logo ({PREMIUM_LOGO_FONTS.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tall')}
                className={`h-8 px-3.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  activeTab === 'tall'
                    ? 'bg-[#FACC15]/20 text-[#FACC15] border border-[#FACC15]/40'
                    : 'text-slate-400 hover:text-[#FACC15]'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#FACC15]" />
                <span>Tall ({TALL_CONDENSED_FONTS.length})</span>
              </button>
            </div>
          </div>

          {/* Right: Search Input */}
          <div className="relative flex-1 min-w-0 lg:max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search premium font or foundry..."
              className="w-full h-[42px] sm:h-10 pl-10 pr-9 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 focus:border-red-500/70 text-sm sm:text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. TWO SEPARATE CURATED SECTIONS */}
      {totalMatches > 0 ? (
        <div className="space-y-12">
          {/* Section A: Luxury Logo Fonts (#D4FF33) */}
          {filteredLogos.length > 0 && (
            <section id="premium-logo-section" className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-slate-800/90">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#D4FF33]/15 border border-[#D4FF33]/35 text-[#D4FF33] flex items-center justify-center shrink-0">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2.5">
                      <span>Luxury Logo Fonts</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#D4FF33]/15 text-[#D4FF33] border border-[#D4FF33]/35">
                        {filteredLogos.length}
                      </span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Editorial ligature serifs, monoline loops &amp; bold geometric brand wordmarks
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredLogos.map(renderCard)}
              </div>
            </section>
          )}

          {/* Section B: Tall Condensed Fonts (#FACC15) */}
          {filteredTall.length > 0 && (
            <section id="premium-tall-section" className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-slate-800/90">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FACC15]/15 border border-[#FACC15]/35 text-[#FACC15] flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2.5">
                      <span>Tall Condensed Fonts</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/35">
                        {filteredTall.length}
                      </span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      High-impact narrow display fonts built for posters, Reels captions, thumbnails &amp; After Effects edits
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredTall.map(renderCard)}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="text-center py-16 px-4 rounded-3xl bg-slate-950/95 border border-slate-800/90 shadow-xl">
          <Crown className="w-8 h-8 text-[#D4FF33] mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">No premium fonts matched</h3>
          <p className="text-xs text-slate-400 mb-5">Try clearing your search or switching tabs.</p>
          <button
            type="button"
            onClick={() => {
              setActiveTab('all');
              setSearchQuery('');
            }}
            className="h-10 px-5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Shared Font Detail Modal */}
      <PremiumFontDetailModal font={selectedFont} onClose={() => setSelectedFont(null)} />
      </div>
    </>
  );
};
