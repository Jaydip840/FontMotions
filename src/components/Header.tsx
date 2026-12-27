import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, Crown, Bookmark, Sparkles, Clapperboard, Palette, Menu, X, ChevronRight, ChevronDown, HelpCircle, Info, ShieldCheck, Box, Layers } from 'lucide-react';
import { SPAView, AEDimensionFilter, ColorsTabFilter } from '../types/font';
import { AE_ANIMATIONS } from '../data/aeAnimations';
import { COLOR_COMBINATIONS, SOLID_COLORS } from '../data/colorPalettes';

interface HeaderProps {
  currentView: SPAView;
  onViewChange: (view: SPAView) => void;
  aeDimensionFilter: AEDimensionFilter;
  onSelectAEDimension: (dim: AEDimensionFilter) => void;
  colorsTab: ColorsTabFilter;
  onSelectColorsTab: (tab: ColorsTabFilter) => void;
  fontCount: number;
  favoriteCount: number;
  onOpenFavorites: () => void;
}

const COLOR_MENU_ITEMS: { id: ColorsTabFilter; label: string; sub: string; count: number; dot: string; color: string }[] = [
  { id: 'all', label: 'All Colors', sub: 'Combos & solid shades', count: COLOR_COMBINATIONS.length + SOLID_COLORS.length, dot: 'bg-red-500', color: 'text-red-400' },
  { id: 'combos', label: 'Color Combinations', sub: '3 & 5-color palettes', count: COLOR_COMBINATIONS.length, dot: 'bg-amber-400', color: 'text-amber-300' },
  { id: 'solids', label: 'Solid Colors', sub: 'Best solid + text pairs', count: SOLID_COLORS.length, dot: 'bg-emerald-400', color: 'text-emerald-300' },
];

const AE_COUNTS = {
  all: AE_ANIMATIONS.length,
  '2d': AE_ANIMATIONS.filter(
    (a) => a.category !== '3D & Flip' && a.category !== 'Counters & Numbers' && a.category !== 'Cards & UI'
  ).length,
  '3d': AE_ANIMATIONS.filter((a) => a.category === '3D & Flip').length,
  counters: AE_ANIMATIONS.filter((a) => a.category === 'Counters & Numbers').length,
  cards: AE_ANIMATIONS.filter((a) => a.category === 'Cards & UI').length,
};

const AE_MENU_ITEMS: { id: AEDimensionFilter; label: string; sub: string; count: number; color: string; dot: string }[] = [
  { id: 'all', label: 'All Animations', sub: 'Full motion library', count: AE_COUNTS.all, color: 'text-red-400', dot: 'bg-red-500' },
  { id: '2d', label: '2D Text Animations', sub: 'Kinetic, glitch & glow', count: AE_COUNTS['2d'], color: 'text-red-400', dot: 'bg-red-400' },
  { id: '3d', label: '3D Text Animations', sub: 'Solid extruded 3D presets', count: AE_COUNTS['3d'], color: 'text-red-300', dot: 'bg-rose-500' },
  { id: 'counters', label: 'Counters & Numbers', sub: 'Expressions & rollups', count: AE_COUNTS.counters, color: 'text-emerald-400', dot: 'bg-emerald-400' },
  { id: 'cards', label: 'Card & UI Animations', sub: 'Carousels & glass UI', count: AE_COUNTS.cards, color: 'text-sky-400', dot: 'bg-sky-400' },
];

const NAV_ITEMS: { id: SPAView; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'catalog', label: 'All Fonts', icon: LayoutGrid },
  { id: 'animations', label: 'AE Animations', icon: Clapperboard },
  { id: 'colors', label: 'Colors', icon: Palette },
  { id: 'about', label: 'About', icon: Info },
  { id: 'faq', label: 'FAQ', icon: HelpCircle },
  { id: 'policy', label: 'Policy & DMCA', icon: ShieldCheck },
];

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onViewChange,
  aeDimensionFilter,
  onSelectAEDimension,
  colorsTab,
  onSelectColorsTab,
  fontCount,
  favoriteCount,
  onOpenFavorites,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<'catalog' | 'animations' | 'colors' | null>(null);
  const [fontsMenuOpen, setFontsMenuOpen] = useState(false);
  const [aeMenuOpen, setAeMenuOpen] = useState(false);
  const [colorsMenuOpen, setColorsMenuOpen] = useState(false);
  const fontsDropdownRef = useRef<HTMLDivElement | null>(null);
  const aeDropdownRef = useRef<HTMLDivElement | null>(null);
  const colorsDropdownRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const glowShadowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (fontsDropdownRef.current && !fontsDropdownRef.current.contains(e.target as Node)) {
        setFontsMenuOpen(false);
      }
      if (aeDropdownRef.current && !aeDropdownRef.current.contains(e.target as Node)) {
        setAeMenuOpen(false);
      }
      if (colorsDropdownRef.current && !colorsDropdownRef.current.contains(e.target as Node)) {
        setColorsMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFontsMenuOpen(false);
        setAeMenuOpen(false);
        setColorsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  // GPU-smooth zero-rerender scroll progress border fill & glow
  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${pct})`;
      }
      if (glowShadowRef.current) {
        glowShadowRef.current.style.opacity = pct > 0.005 ? String(Math.min(1, 0.35 + pct * 0.65)) : '0';
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40">
        {/* Curved Fixed Shell Surface (overflow-hidden only on shell so nav dropdowns never clip) */}
        <div
          aria-hidden
          className="absolute inset-0 rounded-b-2xl sm:rounded-b-3xl bg-slate-950 border-b border-slate-800/80 shadow-[0_14px_40px_rgba(0,0,0,0.92)] overflow-hidden pointer-events-none"
        >
          {/* Base Subtle Track Line Following Curve */}
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-800/70" />

          {/* Dynamic Glowing Scroll-Fill Bottom Border Following Curve */}
          <div
            ref={progressBarRef}
            className="absolute bottom-0 left-0 right-0 h-[2.5px] origin-left bg-gradient-to-r from-red-700 via-red-500 to-rose-300 z-20"
            style={{
              transform: 'scaleX(0)',
              boxShadow: '0 0 10px rgba(239, 68, 68, 0.95), 0 0 22px rgba(239, 68, 68, 0.65), 0 2px 14px rgba(244, 63, 94, 0.55)',
            }}
          />
        </div>

        {/* Soft Recessed Dark Shadow Below Curve so Scrolling Content Tucks Smoothly Under */}
        <div
          ref={glowShadowRef}
          aria-hidden
          className="absolute left-3 right-3 sm:left-6 sm:right-6 top-full h-6 bg-gradient-to-b from-slate-950/80 via-red-950/15 to-transparent pointer-events-none transition-opacity duration-200"
          style={{ opacity: 0 }}
        />

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-[2cm] h-16 flex items-center justify-between gap-4">

          {/* Brand Logo & Title with HOMOARAK Font */}
          <motion.div
            onClick={() => {
              onViewChange('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="flex items-center gap-3 cursor-pointer shrink-0 select-none group"
          >
            {/* Animated Rotating Futuristic Cyber SVG Icon Badge */}
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-red-600 via-red-500 to-rose-400 p-[1.5px] shadow-lg shadow-red-600/30 shrink-0 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center relative overflow-hidden">
                <svg className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-red-500 animate-spin-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 16C6 10 9 18 12 12C15 6 18 14 21 8" stroke="url(#cyber-grad)" strokeWidth="2.2" />
                  <circle cx="12" cy="12" r="2.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.2" />
                  <defs>
                    <linearGradient id="cyber-grad" x1="3" y1="12" x2="21" y2="12" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#ffffff" />
                      <stop offset="0.5" stopColor="#ef4444" />
                      <stop offset="1" stopColor="#f43f5e" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>

            {/* Permanent HOMOARAK Brand Title with Cascading Red Glowing Letters */}
            <div className="text-lg sm:text-2xl tracking-wide flex items-center select-none" style={{ fontFamily: 'Homoarak, sans-serif' }}>
              {'FontMotions'.split('').map((char, index) => (
                <span
                  key={index}
                  className="logo-letter-wave font-bold"
                  style={{ animationDelay: `${index * 0.2}s` }}
                >
                  {char}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Desktop Navigation View Tabs (switches cleanly at lg so tablets never wrap) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 p-1 bg-slate-900/90 border border-slate-800 rounded-xl">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              if (item.id === 'catalog') {
                const isFontsActive = currentView === 'catalog' || currentView === 'premium';
                return (
                  <div
                    key={item.id}
                    ref={fontsDropdownRef}
                    className="relative"
                    onMouseEnter={() => setFontsMenuOpen(true)}
                    onMouseLeave={() => setFontsMenuOpen(false)}
                  >
                    <motion.button
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      onClick={() => setFontsMenuOpen((prev) => !prev)}
                      aria-expanded={fontsMenuOpen}
                      aria-haspopup="menu"
                      className={`relative px-3.5 xl:px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors duration-200 z-10 flex items-center gap-1.5 cursor-pointer ${isFontsActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                      {isFontsActive && (
                        <motion.div
                          layoutId="activeNavTab"
                          className="absolute inset-0 bg-red-600 rounded-lg shadow-sm shadow-red-600/25"
                          transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        <Icon className={`w-3.5 h-3.5 ${isFontsActive ? 'text-white' : 'text-slate-400'}`} />
                        <span>{item.label} ({fontCount})</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${fontsMenuOpen ? 'rotate-180' : ''}`} />
                      </span>
                    </motion.button>

                    <AnimatePresence>
                      {fontsMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.97 }}
                          transition={{ duration: 0.14, ease: 'easeOut' }}
                          role="menu"
                          className="absolute left-0 top-full pt-2 z-50"
                        >
                          <div className="w-60 rounded-xl bg-slate-950 border border-slate-700/80 shadow-[0_18px_45px_rgba(0,0,0,0.92)] p-1.5 space-y-1">
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                onViewChange('catalog');
                                setFontsMenuOpen(false);
                              }}
                              className={`w-full px-3 py-2.5 rounded-lg flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                                currentView === 'catalog'
                                  ? 'bg-red-600/20 text-white border border-red-500/35'
                                  : 'text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <LayoutGrid className="w-4 h-4 text-red-400 shrink-0" />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold leading-tight">All Fonts</div>
                                  <div className="text-[10px] font-mono text-slate-400 mt-0.5">{fontCount.toLocaleString()} free fonts</div>
                                </div>
                              </div>
                            </button>

                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                onViewChange('premium');
                                setFontsMenuOpen(false);
                              }}
                              className={`w-full px-3 py-2.5 rounded-lg flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                                currentView === 'premium'
                                  ? 'bg-[#D4FF33]/15 text-white border border-[#D4FF33]/35'
                                  : 'text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <Crown className="w-4 h-4 text-[#D4FF33] shrink-0" />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold leading-tight flex items-center gap-1.5">
                                    <span>Premium Fonts</span>
                                  </div>
                                  <div className="text-[10px] font-mono text-slate-400 mt-0.5">34 logo &amp; tall editions</div>
                                </div>
                              </div>
                              <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700/80 text-[9px] font-mono font-bold text-[#FACC15] shrink-0">
                                34
                              </span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              if (item.id === 'animations') {
                const isAeActive = currentView === 'animations';
                return (
                  <div
                    key={item.id}
                    ref={aeDropdownRef}
                    className="relative"
                    onMouseEnter={() => setAeMenuOpen(true)}
                    onMouseLeave={() => setAeMenuOpen(false)}
                  >
                    <motion.button
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      onClick={() => setAeMenuOpen((prev) => !prev)}
                      aria-expanded={aeMenuOpen}
                      aria-haspopup="menu"
                      className={`relative px-3.5 xl:px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors duration-200 z-10 flex items-center gap-1.5 cursor-pointer ${isAeActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                      {isAeActive && (
                        <motion.div
                          layoutId="activeNavTab"
                          className="absolute inset-0 bg-red-600 rounded-lg shadow-sm shadow-red-600/25"
                          transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        <Icon className={`w-3.5 h-3.5 ${isAeActive ? 'text-white' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${aeMenuOpen ? 'rotate-180' : ''}`} />
                      </span>
                    </motion.button>

                    <AnimatePresence>
                      {aeMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.97 }}
                          transition={{ duration: 0.14, ease: 'easeOut' }}
                          role="menu"
                          className="absolute left-0 top-full pt-2 z-50"
                        >
                          <div className="w-64 rounded-xl bg-slate-950 border border-slate-700/80 shadow-[0_18px_45px_rgba(0,0,0,0.92)] p-1.5 space-y-1">
                            {AE_MENU_ITEMS.map((aeItem) => {
                              const selected = isAeActive && aeDimensionFilter === aeItem.id;
                              return (
                                <button
                                  key={aeItem.id}
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    onSelectAEDimension(aeItem.id);
                                    setAeMenuOpen(false);
                                  }}
                                  className={`w-full px-3 py-2 rounded-lg flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                                    selected
                                      ? 'bg-red-600/20 text-white border border-red-500/35'
                                      : 'text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    {aeItem.id === '3d' ? (
                                      <Box className="w-4 h-4 text-red-400 shrink-0" />
                                    ) : aeItem.id === 'cards' ? (
                                      <Layers className="w-4 h-4 text-sky-400 shrink-0" />
                                    ) : (
                                      <span className={`w-2 h-2 rounded-full shrink-0 ml-1 mr-1 ${aeItem.dot}`} />
                                    )}
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold leading-tight truncate">{aeItem.label}</div>
                                      <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">{aeItem.sub}</div>
                                    </div>
                                  </div>
                                  <span className={`px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700/80 text-[10px] font-mono font-bold shrink-0 ${aeItem.color}`}>
                                    {aeItem.count}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              if (item.id === 'colors') {
                const isColorsActive = currentView === 'colors';
                return (
                  <div
                    key={item.id}
                    ref={colorsDropdownRef}
                    className="relative"
                    onMouseEnter={() => setColorsMenuOpen(true)}
                    onMouseLeave={() => setColorsMenuOpen(false)}
                  >
                    <motion.button
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      onClick={() => setColorsMenuOpen((prev) => !prev)}
                      aria-expanded={colorsMenuOpen}
                      aria-haspopup="menu"
                      className={`relative px-3.5 xl:px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors duration-200 z-10 flex items-center gap-1.5 cursor-pointer ${isColorsActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                      {isColorsActive && (
                        <motion.div
                          layoutId="activeNavTab"
                          className="absolute inset-0 bg-red-600 rounded-lg shadow-sm shadow-red-600/25"
                          transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        <Icon className={`w-3.5 h-3.5 ${isColorsActive ? 'text-white' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${colorsMenuOpen ? 'rotate-180' : ''}`} />
                      </span>
                    </motion.button>

                    <AnimatePresence>
                      {colorsMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.97 }}
                          transition={{ duration: 0.14, ease: 'easeOut' }}
                          role="menu"
                          className="absolute left-0 top-full pt-2 z-50"
                        >
                          <div className="w-60 rounded-xl bg-slate-950 border border-slate-700/80 shadow-[0_18px_45px_rgba(0,0,0,0.92)] p-1.5 space-y-1">
                            {COLOR_MENU_ITEMS.map((cItem) => {
                              const selected = isColorsActive && colorsTab === cItem.id;
                              return (
                                <button
                                  key={cItem.id}
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    onSelectColorsTab(cItem.id);
                                    setColorsMenuOpen(false);
                                  }}
                                  className={`w-full px-3 py-2 rounded-lg flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                                    selected
                                      ? 'bg-red-600/20 text-white border border-red-500/35'
                                      : 'text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className={`w-2 h-2 rounded-full shrink-0 ml-0.5 ${cItem.dot}`} />
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold leading-tight truncate">{cItem.label}</div>
                                      <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">{cItem.sub}</div>
                                    </div>
                                  </div>
                                  <span className={`px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700/80 text-[10px] font-mono font-bold shrink-0 ${cItem.color}`}>
                                    {cItem.count}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              const isActive = currentView === item.id;
              return (
                <motion.button
                  key={item.id}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  onClick={() => onViewChange(item.id)}
                  className={`relative px-3.5 xl:px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors duration-200 z-10 flex items-center gap-1.5 cursor-pointer ${isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavTab"
                      className="absolute inset-0 bg-red-600 rounded-lg shadow-sm shadow-red-600/25"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    {item.label}
                  </span>
                </motion.button>
              );
            })}
          </nav>

          {/* Quick Action Buttons & Hamburger Toggle */}
          <div className="flex items-center gap-2">

            {/* Bookmarked Drawer Button (Comfortable 40px touch target) */}
            <motion.button
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              onClick={onOpenFavorites}
              className="flex items-center justify-center h-10 min-w-[40px] px-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-amber-400 hover:border-amber-500/40 transition-all duration-200 shadow-sm relative group cursor-pointer"
              title={`Bookmarked Fonts (${favoriteCount})`}
              aria-label="Bookmarked Fonts"
            >
              <Bookmark className={`w-4 h-4 text-amber-400 ${favoriteCount > 0 ? 'fill-amber-400' : ''}`} />
              {favoriteCount > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-bold text-[10px] leading-none">
                  {favoriteCount}
                </span>
              )}
            </motion.button>

            {/* Hamburger Mobile / Tablet Menu Button */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.15 }}
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-all duration-200 cursor-pointer"
              title="Open Menu Drawer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5 text-red-500" />
            </motion.button>

          </div>

        </div>
      </header>

      {/* Right-Side Slide-Over Hamburger Mobile Drawer - Rendered outside sticky header */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/90 z-[90] lg:hidden"
            />

            {/* Slide-in Right Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-y-0 right-0 w-[300px] max-w-[85vw] h-full bg-slate-950 border-l border-slate-800 p-5 z-[100] flex flex-col justify-between shadow-2xl lg:hidden overflow-y-auto"
            >
              <div className="space-y-6">

                {/* Drawer Top Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-red-600 p-[1px] shadow-sm shadow-red-600/30">
                      <div className="w-full h-full bg-slate-950 rounded-[9px] flex items-center justify-center">
                        <Sparkles className="w-3.5 h-3.5 text-red-500" />
                      </div>
                    </div>
                    <span className="font-bold text-white font-mono text-sm">FontMotions Navigation</span>
                  </div>

                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-all active:scale-95 cursor-pointer"
                    aria-label="Close navigation menu"
                  >
                    <X className="w-4 h-4 text-red-400" />
                  </button>
                </div>

                {/* Main Navigation Links */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-500 tracking-wider block px-1">
                    Main Pages
                  </span>

                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const hasDropdown = item.id === 'catalog' || item.id === 'animations' || item.id === 'colors';
                    const isExpanded = hasDropdown && mobileExpanded === item.id;
                    const isActive =
                      item.id === 'catalog'
                        ? currentView === 'catalog' || currentView === 'premium'
                        : currentView === item.id;

                    return (
                      <div key={item.id} className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (hasDropdown) {
                              setMobileExpanded((prev) => (prev === item.id ? null : (item.id as 'catalog' | 'animations' | 'colors')));
                            } else {
                              onViewChange(item.id);
                              setMobileMenuOpen(false);
                            }
                          }}
                          aria-expanded={hasDropdown ? isExpanded : undefined}
                          className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold font-mono transition-all duration-200 active:scale-[0.98] cursor-pointer ${isActive
                            ? 'bg-red-600 text-white font-bold shadow-md shadow-red-600/25 border border-red-500/40'
                            : 'bg-slate-900/80 text-slate-300 border border-slate-800/80 hover:text-white hover:border-slate-700'
                            }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-red-500'}`} />
                            <span className="truncate">{item.label}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.id === 'catalog' && (
                              <span className="px-2 py-0.5 rounded-md bg-slate-950/60 text-[10px] text-red-200 font-bold">
                                {fontCount}
                              </span>
                            )}
                            {hasDropdown ? (
                              <ChevronDown
                                className={`w-4 h-4 transition-transform duration-200 ${
                                  isExpanded ? 'rotate-180' : ''
                                } ${isActive ? 'text-white' : 'text-slate-400'}`}
                              />
                            ) : (
                              <ChevronRight className={`w-3.5 h-3.5 ${isActive ? 'text-white/80' : 'text-slate-500'}`} />
                            )}
                          </div>
                        </button>

                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.18, ease: 'easeOut' }}
                              className="overflow-hidden"
                            >
                              <div className="pl-3 pt-0.5 pb-1 space-y-1.5 border-l border-slate-800 ml-4">
                                {item.id === 'catalog' && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onViewChange('catalog');
                                        setMobileMenuOpen(false);
                                      }}
                                      className={`w-full px-3 py-2.5 rounded-xl text-[11px] font-semibold font-mono flex items-center justify-between transition-colors cursor-pointer ${
                                        currentView === 'catalog'
                                          ? 'bg-red-600/20 text-white border border-red-500/40'
                                          : 'bg-slate-900/50 text-slate-300 border border-slate-800/70 hover:text-white'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2">
                                        <LayoutGrid className="w-3.5 h-3.5 text-red-400" />
                                        <span>All Fonts</span>
                                      </div>
                                      <span className="text-[10px] font-bold text-red-300">{fontCount}</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onViewChange('premium');
                                        setMobileMenuOpen(false);
                                      }}
                                      className={`w-full px-3 py-2.5 rounded-xl text-[11px] font-semibold font-mono flex items-center justify-between transition-colors cursor-pointer ${
                                        currentView === 'premium'
                                          ? 'bg-[#D4FF33]/15 text-[#D4FF33] border border-[#D4FF33]/40'
                                          : 'bg-slate-900/50 text-slate-300 border border-slate-800/70 hover:text-white'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2">
                                        <Crown className="w-3.5 h-3.5 text-[#D4FF33]" />
                                        <span>Premium Fonts</span>
                                      </div>
                                      <span className="text-[10px] font-bold text-[#FACC15]">34</span>
                                    </button>
                                  </>
                                )}

                                {item.id === 'animations' &&
                                  AE_MENU_ITEMS.map((aeItem) => {
                                    const selected = currentView === 'animations' && aeDimensionFilter === aeItem.id;
                                    return (
                                      <button
                                        key={aeItem.id}
                                        type="button"
                                        onClick={() => {
                                          onSelectAEDimension(aeItem.id);
                                          setMobileMenuOpen(false);
                                        }}
                                        className={`w-full px-3 py-2 rounded-xl text-[11px] font-semibold font-mono flex items-center justify-between transition-colors cursor-pointer ${
                                          selected
                                            ? 'bg-red-600/20 text-white border border-red-500/40'
                                            : 'bg-slate-900/50 text-slate-300 border border-slate-800/70 hover:text-white'
                                        }`}
                                      >
                                        <div className="flex items-center gap-2">
                                          <span className={`w-1.5 h-1.5 rounded-full ${aeItem.dot}`} />
                                          <span>{aeItem.label.replace(' Animations', '')}</span>
                                        </div>
                                        <span className={`text-[10px] font-bold ${aeItem.color}`}>{aeItem.count}</span>
                                      </button>
                                    );
                                  })}

                                {item.id === 'colors' &&
                                  COLOR_MENU_ITEMS.map((cItem) => {
                                    const selected = currentView === 'colors' && colorsTab === cItem.id;
                                    return (
                                      <button
                                        key={cItem.id}
                                        type="button"
                                        onClick={() => {
                                          onSelectColorsTab(cItem.id);
                                          setMobileMenuOpen(false);
                                        }}
                                        className={`w-full px-3 py-2 rounded-xl text-[11px] font-semibold font-mono flex items-center justify-between transition-colors cursor-pointer ${
                                          selected
                                            ? 'bg-red-600/20 text-white border border-red-500/40'
                                            : 'bg-slate-900/50 text-slate-300 border border-slate-800/70 hover:text-white'
                                        }`}
                                      >
                                        <div className="flex items-center gap-2">
                                          <span className={`w-1.5 h-1.5 rounded-full ${cItem.dot}`} />
                                          <span>{cItem.label}</span>
                                        </div>
                                        <span className={`text-[10px] font-bold ${cItem.color}`}>{cItem.count}</span>
                                      </button>
                                    );
                                  })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Utilities Section */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <span className="text-[10px] font-mono uppercase font-bold text-slate-500 tracking-wider block px-1">
                    Studio Drawers
                  </span>

                  <button
                    onClick={() => {
                      onOpenFavorites();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-amber-400 text-xs font-semibold font-mono transition-all active:scale-95"
                  >
                    <div className="flex items-center gap-2.5">
                      <Bookmark className="w-4 h-4 text-amber-400 fill-amber-400/20" />
                      <span>Bookmarked Favorites</span>
                    </div>
                    {favoriteCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                        {favoriteCount}
                      </span>
                    )}
                  </button>
                </div>

              </div>

              {/* Drawer Bottom Footer */}
              <div className="pt-4 border-t border-slate-800/80">
                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-center space-y-1">
                  <span className="text-[11px] font-bold text-white font-mono block">
                    FontMotions Studio
                  </span>
                  <span className="text-[10px] text-slate-400 font-sans block">
                    {fontCount.toLocaleString()}+ Free Web Fonts & Live Studio
                  </span>
                </div>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
