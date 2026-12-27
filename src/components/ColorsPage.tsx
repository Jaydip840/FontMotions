import React, { useEffect, useMemo, useState, startTransition } from 'react';
import { motion } from 'framer-motion';
import { Palette, Search, X, Copy, Check, Layers, Sparkles } from 'lucide-react';
import {
  COLOR_COMBINATIONS,
  SOLID_COLORS,
  COLOR_COMBO_CATEGORIES,
  SOLID_COLOR_CATEGORIES,
  hexToRgb,
  getContrastRatio,
  getWcagGrade,
  getPairedSwatchText,
  ColorCombination,
  SolidColorItem,
} from '../data/colorPalettes';
import { CustomDropdown, DropdownOption } from './CustomDropdown';
import { ColorsTabFilter } from '../types/font';

interface ColorsPageProps {
  activeTab: ColorsTabFilter;
  onActiveTabChange: (tab: ColorsTabFilter) => void;
}

export const ColorsPage: React.FC<ColorsPageProps> = ({
  activeTab,
  onActiveTabChange: setActiveTab,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Keep Style dropdown synced when Header Colors dropdown switches tab
  useEffect(() => {
    setSelectedCategory('All');
  }, [activeTab]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [contentReady, setContentReady] = useState<boolean>(false);

  // Defer heavy palette grid mount until after the 0.4s hero animation completes (zero stutter)
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const raf = window.requestAnimationFrame(() => {
      timer = window.setTimeout(() => {
        if (!cancelled) {
          startTransition(() => setContentReady(true));
        }
      }, 420);
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1600);
  };

  const categoryOptions: DropdownOption[] = useMemo(() => {
    if (activeTab === 'combos') {
      return COLOR_COMBO_CATEGORIES.map((c) => ({
        value: c,
        label: c === 'All' ? 'All Palette Styles' : c,
        sublabel:
          c === 'All'
            ? `${COLOR_COMBINATIONS.length} palettes`
            : `${COLOR_COMBINATIONS.filter((p) => p.category === c).length} palettes`,
      }));
    }
    if (activeTab === 'solids') {
      return SOLID_COLOR_CATEGORIES.map((c) => ({
        value: c,
        label: c === 'All' ? 'All Solid Groups' : c,
        sublabel:
          c === 'All'
            ? `${SOLID_COLORS.length} colors`
            : `${SOLID_COLORS.filter((s) => s.category === c).length} colors`,
      }));
    }
    const comboCats = COLOR_COMBO_CATEGORIES.filter((c) => c !== 'All');
    const solidCats = SOLID_COLOR_CATEGORIES.filter((c) => c !== 'All');
    return [
      { value: 'All', label: 'All Color Styles', sublabel: `${COLOR_COMBINATIONS.length + SOLID_COLORS.length} items` },
      ...comboCats.map((c) => ({
        value: c,
        label: c,
        sublabel: `${COLOR_COMBINATIONS.filter((p) => p.category === c).length} palettes`,
      })),
      ...solidCats.map((c) => ({
        value: c,
        label: c,
        sublabel: `${SOLID_COLORS.filter((s) => s.category === c).length} solids`,
      })),
    ];
  }, [activeTab]);

  const filteredCombos: ColorCombination[] = useMemo(() => {
    if (activeTab === 'solids') return [];
    const q = searchQuery.trim().toLowerCase();
    return COLOR_COMBINATIONS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (q) {
        const hit =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.tags.some((t) => t.toLowerCase().includes(q)) ||
          item.colors.some(
            (c) =>
              c.name.toLowerCase().includes(q) ||
              c.hex.toLowerCase().includes(q) ||
              (c.textHex && c.textHex.toLowerCase().includes(q))
          );
        if (!hit) return false;
      }
      return true;
    });
  }, [activeTab, selectedCategory, searchQuery]);

  const filteredSolids: SolidColorItem[] = useMemo(() => {
    if (activeTab === 'combos') return [];
    const q = searchQuery.trim().toLowerCase();
    return SOLID_COLORS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (q) {
        const hit =
          item.name.toLowerCase().includes(q) ||
          item.hex.toLowerCase().includes(q) ||
          item.textHex.toLowerCase().includes(q) ||
          hexToRgb(item.hex).includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.tags.some((t) => t.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [activeTab, selectedCategory, searchQuery]);

  const hasResults = filteredCombos.length > 0 || filteredSolids.length > 0;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-[2cm] py-8 sm:py-12 space-y-8 sm:space-y-10">
      {/* 1. HERO SECTION (Matching FAQ Page) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center space-y-3 max-w-2xl mx-auto"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/40 border border-red-500/30 text-xs font-mono font-bold text-red-300 uppercase tracking-widest shadow-sm">
          <Palette className="w-3.5 h-3.5 text-red-400" />
          <span>Color Studio</span>
        </div>

        <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-black tracking-wide uppercase text-white leading-tight font-sans">
          COLOR <span className="bg-gradient-to-r from-white via-red-300 to-red-500 bg-clip-text text-transparent">PALETTES</span>
        </h1>

        <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed max-w-xl mx-auto">
          Curated 3-color &amp; 5-color combinations and best solid colors with their <strong className="text-white">matched font color</strong>, WCAG contrast score, and 1-click HEX &amp; RGB copy.
        </p>
      </motion.div>

      {/* Controls Toolbar — Clean Style Dropdown + Search Only (Tab switcher lives in Header Colors dropdown) */}
      <div className="rounded-2xl p-3 sm:p-3.5 border border-slate-800/90 bg-slate-950/95 shadow-xl relative z-30">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <CustomDropdown
            options={categoryOptions}
            value={selectedCategory}
            onChange={(val) => setSelectedCategory(val)}
            labelPrefix="Style:"
            className="w-full sm:w-72 shrink-0"
            searchable={false}
            itemLabel="styles"
          />

          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, HEX or RGB..."
              className="w-full h-[42px] sm:h-10 pl-10 pr-9 rounded-xl bg-slate-900/90 border border-slate-800 focus:border-red-500/70 text-sm sm:text-xs text-white placeholder-slate-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {!contentReady ? (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 sm:gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-3xl border border-slate-800/70 bg-slate-950/70 p-4 sm:p-5 space-y-3"
            >
              <div className="h-4 w-1/2 rounded bg-slate-800/70" />
              <div className="h-[220px] rounded-2xl bg-slate-900/60" />
              <div className="h-3 w-3/4 rounded bg-slate-800/50" />
            </div>
          ))}
        </div>
      ) : hasResults ? (
        <div className="space-y-12">
          {/* SECTION 1: PREMIUM HORIZONTAL STACKED COLOR COMBINATIONS */}
          {filteredCombos.length > 0 && (
            <section id="color-combinations-section" className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-red-600/15 border border-red-500/35 text-red-400 flex items-center justify-center">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white font-mono flex items-center gap-2">
                      <span>Color Combinations</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-600/15 text-red-300 border border-red-500/30">
                        {filteredCombos.length}
                      </span>
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Every row shows the exact color paired with its <strong className="text-slate-200">best matching font color</strong> — click <span className="font-mono text-slate-200">BG</span> or <span className="font-mono text-slate-200">TEXT</span> chip to copy
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 sm:gap-5">
                {filteredCombos.map((combo) => {
                  const fullPaletteText = combo.colors
                    .map((c, idx) => `${c.name}: ${c.hex} (Font: ${getPairedSwatchText(combo, idx)})`)
                    .join(' | ');
                  const fullCopied = copiedKey === `full:${combo.id}`;

                  return (
                    <article
                      key={combo.id}
                      style={{ contain: 'layout style paint', contentVisibility: 'auto', containIntrinsicSize: '360px' }}
                      className="group relative rounded-3xl border border-slate-800/90 hover:border-red-500/50 bg-[#080c16] p-4 sm:p-5 flex flex-col gap-3.5 transition-colors duration-200 shadow-2xl overflow-hidden"
                    >
                      {/* Subtle hover top hairline */}
                      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-red-600 via-amber-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />

                      {/* Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-[15px] font-extrabold text-white tracking-tight truncate group-hover:text-red-300 transition-colors">
                              {combo.name}
                            </h3>
                            {combo.featured && (
                              <span className="px-1.5 py-0.5 rounded-md text-[8px] font-mono font-bold uppercase bg-amber-500/15 text-amber-300 border border-amber-500/35 shrink-0">
                                Curated
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1 text-[10px] font-mono text-slate-400">
                            <span>{combo.category}</span>
                            <span className="text-slate-700">•</span>
                            <span className="text-slate-500">{combo.colors.length} Colors</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopy(`full:${combo.id}`, fullPaletteText)}
                          className={`h-9 sm:h-8 px-3.5 sm:px-3 rounded-xl border text-[11px] sm:text-[10px] font-mono font-bold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer ${
                            fullCopied
                              ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                              : 'bg-slate-900 hover:bg-red-600 border-slate-700/80 hover:border-red-500 text-slate-200 hover:text-white'
                          }`}
                          title="Copy all BG + matched font HEX codes"
                        >
                          {fullCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{fullCopied ? 'Copied' : 'Copy All'}</span>
                        </button>
                      </div>

                      {/* Horizontal Stacked Swatch Bars — Full Readability + Matched Font Color */}
                      <div className="flex flex-col gap-2">
                        {combo.colors.map((swatch, idx) => {
                          const textHex = getPairedSwatchText(combo, idx);
                          const ratio = getContrastRatio(swatch.hex, textHex);
                          const grade = getWcagGrade(ratio);
                          const bgKey = `${combo.id}:bg:${idx}`;
                          const txKey = `${combo.id}:tx:${idx}`;
                          const bgCopied = copiedKey === bgKey;
                          const txCopied = copiedKey === txKey;
                          const isCompact = combo.colors.length >= 5;

                          return (
                            <div
                              key={`${swatch.hex}-${idx}`}
                              className={`rounded-2xl flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-3.5 transition-transform duration-150 hover:scale-[1.01] border border-black/10 ${
                                isCompact ? 'py-2.5' : 'py-3.5'
                              }`}
                              style={{ backgroundColor: swatch.hex, color: textHex }}
                            >
                              {/* Left: Color Name rendered directly in its matched font color */}
                              <div className="min-w-0 flex items-center gap-2.5">
                                <span
                                  className="text-[11px] font-black font-mono shrink-0 w-6 h-6 rounded-lg flex items-center justify-center border"
                                  style={{
                                    borderColor: `${textHex}44`,
                                    backgroundColor: `${textHex}14`,
                                  }}
                                  title="Live font sample"
                                >
                                  Aa
                                </span>
                                <div className="min-w-0">
                                  <div className="text-xs sm:text-[13px] font-extrabold tracking-tight leading-tight truncate">
                                    {swatch.name}
                                  </div>
                                  <div className="text-[9px] font-mono opacity-80 flex items-center gap-1.5 mt-0.5">
                                    <span className="uppercase">{swatch.role || `Shade ${idx + 1}`}</span>
                                    <span>•</span>
                                    <span className="font-bold">{ratio.toFixed(1)}:1 {grade}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Right: 1-Click Copy Chips for BG HEX & Matched TEXT HEX */}
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleCopy(txKey, textHex)}
                                  className="px-2.5 py-1.5 sm:px-2 sm:py-1 rounded-lg text-[10px] sm:text-[9px] font-mono font-bold flex items-center gap-1 border transition-opacity hover:opacity-100 opacity-90 cursor-pointer"
                                  style={{
                                    borderColor: `${textHex}55`,
                                    backgroundColor: `${textHex}18`,
                                    color: textHex,
                                  }}
                                  title={`Copy matched font color ${textHex}`}
                                >
                                  <span
                                    className="w-2 h-2 rounded-full border border-black/20 shrink-0"
                                    style={{ backgroundColor: textHex }}
                                  />
                                  <span>{txCopied ? 'OK' : `TXT ${textHex}`}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleCopy(bgKey, swatch.hex)}
                                  className="px-2.5 py-1.5 sm:px-2 sm:py-1 rounded-lg text-[10px] sm:text-[9px] font-mono font-black border transition-opacity hover:opacity-100 opacity-95 cursor-pointer"
                                  style={{
                                    borderColor: `${textHex}66`,
                                    backgroundColor: textHex,
                                    color: swatch.hex,
                                  }}
                                  title={`Copy background color ${swatch.hex}`}
                                >
                                  {bgCopied ? 'COPIED' : swatch.hex}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Footer Description */}
                      <p className="text-[11px] text-slate-400 leading-relaxed pt-0.5">
                        {combo.description}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* SECTION 2: PREMIUM SOLID COLORS WITH MATCHED FONT COLOR */}
          {filteredSolids.length > 0 && (
            <section id="solid-colors-section" className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-sky-600/15 border border-sky-500/35 text-sky-400 flex items-center justify-center">
                    <Palette className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white font-mono flex items-center gap-2">
                      <span>Solid Colors &amp; Matched Font</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-600/15 text-sky-300 border border-sky-500/30">
                        {filteredSolids.length}
                      </span>
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Every solid swatch previews its <strong className="text-slate-200">best harmonious font color</strong> — copy BG HEX, Font HEX, or RGB in one click
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredSolids.map((item) => {
                  const rgb = hexToRgb(item.hex);
                  const ratio = getContrastRatio(item.hex, item.textHex);
                  const grade = getWcagGrade(ratio);
                  const bgCopied = copiedKey === `hex:${item.id}`;
                  const txCopied = copiedKey === `tx:${item.id}`;
                  const rgbCopied = copiedKey === `rgb:${item.id}`;

                  return (
                    <article
                      key={item.id}
                      style={{ contain: 'layout style paint', contentVisibility: 'auto', containIntrinsicSize: '250px' }}
                      className="group rounded-3xl border border-slate-800/90 hover:border-sky-500/50 bg-[#080c16] overflow-hidden flex flex-col transition-colors duration-200 shadow-xl"
                    >
                      {/* Clean Luxury Swatch Specimen Face — Name Rendered in Matched Font Color */}
                      <button
                        type="button"
                        onClick={() => handleCopy(`hex:${item.id}`, item.hex)}
                        className="h-36 w-full p-4 flex flex-col justify-between text-left cursor-pointer relative overflow-hidden transition-transform active:scale-[0.99]"
                        style={{ backgroundColor: item.hex, color: item.textHex }}
                        title={`Click to copy background HEX ${item.hex}`}
                      >
                        <div className="flex items-center justify-between w-full gap-2">
                          <span className="text-[9px] font-mono font-bold uppercase tracking-widest opacity-80 truncate">
                            {item.category}
                          </span>
                          <span
                            className="px-1.5 py-0.5 rounded-md text-[8px] font-mono font-bold border shrink-0"
                            style={{
                              borderColor: `${item.textHex}55`,
                              backgroundColor: `${item.textHex}16`,
                            }}
                          >
                            {ratio.toFixed(1)}:1 {grade}
                          </span>
                        </div>

                        <div className="space-y-0.5">
                          <div className="text-xl font-black tracking-tight leading-tight">
                            {item.name}
                          </div>
                          <div className="text-[10px] font-mono font-bold opacity-85 flex items-center gap-1.5">
                            <span>Font Match: {item.textHex}</span>
                          </div>
                        </div>
                      </button>

                      {/* Clean 3-Chip Footer: BG HEX / Font HEX / RGB */}
                      <div className="p-3 bg-slate-950/95 border-t border-slate-800/80 space-y-2">
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopy(`hex:${item.id}`, item.hex)}
                            className={`h-9 sm:h-8 px-2.5 rounded-lg border text-[11px] sm:text-[10px] font-mono font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                              bgCopied
                                ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                                : 'bg-slate-900 hover:bg-slate-800 border-slate-800 hover:border-slate-700 text-white'
                            }`}
                            title="Copy Background HEX"
                          >
                            {bgCopied ? (
                              <Check className="w-3 h-3 shrink-0" />
                            ) : (
                              <span
                                className="w-2.5 h-2.5 rounded-sm border border-white/25 shrink-0"
                                style={{ backgroundColor: item.hex }}
                              />
                            )}
                            <span className="truncate">{bgCopied ? 'Copied!' : item.hex}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopy(`tx:${item.id}`, item.textHex)}
                            className={`h-9 sm:h-8 px-2.5 rounded-lg border text-[11px] sm:text-[10px] font-mono font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                              txCopied
                                ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                                : 'bg-slate-900 hover:bg-slate-800 border-slate-800 hover:border-slate-700 text-slate-200'
                            }`}
                            title={`Copy Matched Font Color ${item.textHex}`}
                          >
                            {txCopied ? (
                              <Check className="w-3 h-3 shrink-0" />
                            ) : (
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
                                style={{ backgroundColor: item.textHex }}
                              />
                            )}
                            <span className="truncate">{txCopied ? 'Copied!' : `Aa ${item.textHex}`}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopy(`rgb:${item.id}`, `rgb(${rgb})`)}
                          className={`w-full h-9 sm:h-8 px-2.5 rounded-lg border text-[11px] sm:text-[10px] font-mono font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            rgbCopied
                              ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                              : 'bg-slate-900/60 hover:bg-slate-800 border-slate-800/80 text-slate-400 hover:text-slate-200'
                          }`}
                          title={`Copy rgb(${rgb})`}
                        >
                          {rgbCopied ? <Check className="w-3 h-3" /> : <span className="text-[9px] text-slate-500">RGB</span>}
                          <span>{rgbCopied ? 'Copied!' : rgb}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="text-center py-16 rounded-3xl bg-slate-900/50 border border-slate-800">
          <Sparkles className="w-8 h-8 text-red-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">No colors matched</h3>
          <p className="text-xs text-slate-400 mb-4">Try clearing your search or choosing another style.</p>
          <button
            type="button"
            onClick={() => {
              setActiveTab('all');
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
