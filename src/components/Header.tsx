import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, Bookmark, Sparkles, Clapperboard, Menu, X, ChevronRight, HelpCircle, Info, ShieldCheck } from 'lucide-react';
import { SPAView } from '../types/font';

interface HeaderProps {
  currentView: SPAView;
  onViewChange: (view: SPAView) => void;
  fontCount: number;
  favoriteCount: number;
  onOpenFavorites: () => void;
}

const NAV_ITEMS: { id: SPAView; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'catalog', label: 'All Fonts', icon: LayoutGrid },
  { id: 'animations', label: 'AE Animations', icon: Clapperboard },
  { id: 'about', label: 'About', icon: Info },
  { id: 'faq', label: 'FAQ', icon: HelpCircle },
  { id: 'policy', label: 'Policy & DMCA', icon: ShieldCheck },
];

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onViewChange,
  fontCount,
  favoriteCount,
  onOpenFavorites,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const glowShadowRef = useRef<HTMLDivElement | null>(null);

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
      <header className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800/80 shadow-[0_6px_28px_rgba(0,0,0,0.75)]">
        {/* Base Subtle Track Line */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-800/70 pointer-events-none" />

        {/* Dynamic Glowing Scroll-Fill Bottom Border */}
        <div
          ref={progressBarRef}
          className="absolute bottom-0 left-0 right-0 h-[2.5px] origin-left bg-gradient-to-r from-red-700 via-red-500 to-rose-300 pointer-events-none z-20"
          style={{
            transform: 'scaleX(0)',
            boxShadow: '0 0 10px rgba(239, 68, 68, 0.95), 0 0 22px rgba(239, 68, 68, 0.65), 0 2px 14px rgba(244, 63, 94, 0.55)',
          }}
        />

        {/* Ambient Downward Red Border Glow on Scroll */}
        <div
          ref={glowShadowRef}
          className="absolute left-0 right-0 -bottom-3 h-3 bg-gradient-to-b from-red-600/35 to-transparent pointer-events-none transition-opacity duration-200"
          style={{ opacity: 0 }}
        />

        <div className="w-full px-4 sm:px-6 lg:px-[2cm] h-16 flex items-center justify-between gap-4">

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
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-600 via-red-500 to-rose-400 p-[1.5px] shadow-lg shadow-red-600/30 shrink-0 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center relative overflow-hidden">
                <svg className="w-5 h-5 text-red-500 animate-spin-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
            <div className="text-xl sm:text-2xl tracking-wide flex items-center select-none" style={{ fontFamily: 'Homoarak, sans-serif' }}>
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

          {/* Desktop Navigation View Tabs */}
          <nav className="hidden md:flex items-center gap-1 p-1 bg-slate-900/90 border border-slate-800 rounded-xl">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <motion.button
                  key={item.id}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  onClick={() => onViewChange(item.id)}
                  className={`relative px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-200 z-10 flex items-center gap-2 ${isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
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
                    {item.label} {item.id === 'catalog' && `(${fontCount})`}
                  </span>
                </motion.button>
              );
            })}
          </nav>

          {/* Quick Action Buttons & Hamburger Toggle */}
          <div className="flex items-center gap-2">

            {/* Bookmarked Drawer Button (Icon Only) */}
            <motion.button
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              onClick={onOpenFavorites}
              className="flex items-center justify-center p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-amber-400 hover:border-amber-500/40 transition-all duration-200 shadow-sm relative group"
              title={`Bookmarked Fonts (${favoriteCount})`}
              aria-label="Bookmarked Fonts"
            >
              <Bookmark className={`w-4 h-4 text-amber-400 ${favoriteCount > 0 ? 'fill-amber-400' : ''}`} />
              {favoriteCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 font-bold text-[10px] leading-tight">
                  {favoriteCount}
                </span>
              )}
            </motion.button>

            {/* Hamburger Mobile Menu Button */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.15 }}
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-all duration-200"
              title="Open Menu Drawer"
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
            {/* Backdrop Blur Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/90 z-[90] md:hidden"
            />

            {/* Slide-in Right Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-y-0 right-0 w-[290px] max-w-[85vw] h-full bg-slate-950 border-l border-slate-800 p-5 z-[100] flex flex-col justify-between shadow-2xl md:hidden overflow-y-auto"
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
                    className="p-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-all active:scale-95"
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
                    const isActive = currentView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          onViewChange(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold font-mono transition-all duration-200 active:scale-95 ${isActive
                          ? 'bg-red-600 text-white font-bold shadow-md shadow-red-600/25 border border-red-500/40'
                          : 'bg-slate-900/80 text-slate-300 border border-slate-800/80 hover:text-white hover:border-slate-700'
                          }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-red-500'}`} />
                          <span>{item.label}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {item.id === 'catalog' && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-950/60 text-[10px] text-red-300 font-bold">
                              {fontCount}
                            </span>
                          )}
                          <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                        </div>
                      </button>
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
