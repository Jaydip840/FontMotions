import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Zap,
  ShieldCheck,
  Code2,
  ArrowRight,
  ChevronDown
} from 'lucide-react';

interface HeroSectionProps {
  totalFonts: number;
  categoriesCount: number;
  onExploreCatalog: () => void;
  onOpenStudio?: () => void;
  onSearch: (query: string) => void;
  onSelectCategory: (category: string) => void;
  popularCategories: string[];
}

// Smooth Non-Rushed Animated Counter
const AnimatedCounter: React.FC<{ target: number; duration?: number; suffix?: string; className?: string }> = ({
  target,
  duration = 2400,
  suffix = '',
  className = '',
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(easeOut * target);

      setCount(current);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };

    const animFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animFrame);
  }, [target, duration]);

  return (
    <span className={className}>
      {count}{suffix}
    </span>
  );
};

// Smooth physics-based cursor-draggable wrapper:
// - Drifts slowly across the entire Hero section (no fixed spot)
// - Keeps its exact tilt angle when grabbed (never snaps straight)
// - Immediately resumes floating smoothly from the exact drop point on release
const DraggableFloat: React.FC<{
  containerRef: React.RefObject<HTMLElement>;
  initX: number; // 0..1 fraction of container width
  initY: number; // 0..1 fraction of container height
  initVx: number; // px per second (slow!)
  initVy: number; // px per second (slow!)
  initAngle: number; // base tilt angle in deg
  className?: string;
  children: React.ReactNode;
}> = ({ containerRef, initX, initY, initVx, initVy, initAngle, className = '', children }) => {
  const elRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const stateRef = useRef({
    x: 0,
    y: 0,
    vx: initVx,
    vy: initVy,
    angle: initAngle,
    baseAngle: initAngle,
    phase: initX * 6.28 + initY * 3.14,
    initialized: false,
    dragging: false,
    dragOffsetX: 0,
    dragOffsetY: 0,
    lastPtrX: 0,
    lastPtrY: 0,
    lastPtrTime: 0,
    throwVx: 0,
    throwVy: 0,
  });

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = (now: number) => {
      const el = elRef.current;
      const container = containerRef.current;
      if (!el || !container) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      const ew = el.offsetWidth || 100;
      const eh = el.offsetHeight || 60;
      const maxX = Math.max(8, cw - ew - 8);
      const maxY = Math.max(8, ch - eh - 8);

      if (!s.initialized && cw > 0 && ch > 0) {
        s.x = Math.max(8, Math.min(maxX, cw * initX));
        s.y = Math.max(8, Math.min(maxY, ch * initY));
        s.initialized = true;
      }

      if (!s.dragging && !prefersReduced) {
        // Gentle velocity damping back toward calm cruise speed
        const targetSpeed = Math.hypot(initVx, initVy) || 14;
        const curSpeed = Math.hypot(s.vx, s.vy);
        if (curSpeed > targetSpeed * 1.15) {
          const factor = Math.max(targetSpeed, curSpeed - (curSpeed - targetSpeed) * dt * 2.2) / curSpeed;
          s.vx *= factor;
          s.vy *= factor;
        }

        s.x += s.vx * dt;
        s.y += s.vy * dt;

        // Soft boundary bounce so elements always roam inside the Hero
        if (s.x < 8) {
          s.x = 8;
          s.vx = Math.abs(s.vx);
        } else if (s.x > maxX) {
          s.x = maxX;
          s.vx = -Math.abs(s.vx);
        }
        if (s.y < 8) {
          s.y = 8;
          s.vy = Math.abs(s.vy);
        } else if (s.y > maxY) {
          s.y = maxY;
          s.vy = -Math.abs(s.vy);
        }

        // Slow continuous organic tilt sway
        s.phase += dt * 0.45;
        s.angle = s.baseAngle + Math.sin(s.phase) * 5;
      }

      el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0) rotate(${s.angle.toFixed(2)}deg)`;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [containerRef, initX, initY, initVx, initVy]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = elRef.current;
    const container = containerRef.current;
    if (!el || !container) return;

    e.stopPropagation();
    const contRect = container.getBoundingClientRect();
    const s = stateRef.current;

    s.dragging = true;
    s.dragOffsetX = e.clientX - contRect.left - s.x;
    s.dragOffsetY = e.clientY - contRect.top - s.y;
    s.lastPtrX = e.clientX;
    s.lastPtrY = e.clientY;
    s.lastPtrTime = performance.now();
    s.throwVx = 0;
    s.throwVy = 0;

    setDragging(true);
    el.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    const container = containerRef.current;
    const el = elRef.current;
    if (!s.dragging || !container || !el) return;

    const contRect = container.getBoundingClientRect();
    const now = performance.now();
    const dt = Math.max(0.008, (now - s.lastPtrTime) / 1000);

    const maxX = Math.max(8, contRect.width - el.offsetWidth - 8);
    const maxY = Math.max(8, contRect.height - el.offsetHeight - 8);
    const rawX = e.clientX - contRect.left - s.dragOffsetX;
    const rawY = e.clientY - contRect.top - s.dragOffsetY;

    s.x = Math.max(8, Math.min(maxX, rawX));
    s.y = Math.max(8, Math.min(maxY, rawY));

    // Smooth gentle throw velocity capped low so floating stays calm after release
    s.throwVx = (e.clientX - s.lastPtrX) / dt;
    s.throwVy = (e.clientY - s.lastPtrY) / dt;
    s.lastPtrX = e.clientX;
    s.lastPtrY = e.clientY;
    s.lastPtrTime = now;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.dragging) return;

    s.dragging = false;
    // Resume floating smoothly from dropped point using gentle clamped release direction
    const throwSpeed = Math.hypot(s.throwVx, s.throwVy);
    if (throwSpeed > 25) {
      const clamped = Math.min(75, throwSpeed * 0.22);
      s.vx = (s.throwVx / throwSpeed) * clamped;
      s.vy = (s.throwVy / throwSpeed) * clamped;
    }
    // Preserve exact tilt angle on resume by anchoring baseAngle to current angle
    s.baseAngle = s.angle;
    s.phase = 0;

    setDragging(false);
    try {
      elRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  };

  return (
    <div
      ref={elRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      title="Drag anywhere & release to keep floating"
      className={`absolute top-0 left-0 pointer-events-auto touch-none select-none ${
        dragging ? 'cursor-grabbing z-30' : 'cursor-grab hover:brightness-110'
      } ${className}`}
      style={{ willChange: 'transform' }}
    >
      {children}
    </div>
  );
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  totalFonts,
  categoriesCount,
  onExploreCatalog,
  onOpenStudio,
  onSearch,
}) => {
  const [searchInput, setSearchInput] = useState<string>('');
  const heroRef = useRef<HTMLElement>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onSearch(searchInput.trim());
    } else {
      onExploreCatalog();
    }
  };

  return (
    <section
      ref={heroRef}
      className="relative min-h-[calc(100svh-4rem)] h-auto sm:h-[calc(100dvh-4rem)] sm:min-h-[580px] sm:max-h-[960px] flex flex-col justify-between overflow-hidden bg-transparent text-white select-none border-b border-white/10"
    >
      
      {/* 1. STATIC GPU-FREE AMBIENT RADIAL GLOW (Signature Red + AE Indigo Tint) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(220, 38, 38, 0.16) 0%, rgba(220, 38, 38, 0.05) 32%, transparent 62%), radial-gradient(circle at 14% 38%, rgba(124, 124, 255, 0.16) 0%, transparent 40%), radial-gradient(circle at 86% 42%, rgba(124, 124, 255, 0.14) 0%, transparent 40%)',
          }}
        />
      </div>

      {/* 1B. FREE-ROAMING & CURSOR-DRAGGABLE AFTER EFFECTS ELEMENTS (Slow Smooth Speed) */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden opacity-60 sm:opacity-80 lg:opacity-100">
        {/* 1) Roaming 3D Adobe After Effects "Ae" Logo */}
        <DraggableFloat
          containerRef={heroRef}
          initX={0.07}
          initY={0.18}
          initVx={14}
          initVy={9}
          initAngle={-7}
        >
          <div className="relative scale-[0.58] sm:scale-[0.78] lg:scale-95 xl:scale-100 origin-top-left">
            <div
              className="w-24 h-24 xl:w-28 xl:h-28 rounded-[24px] flex items-center justify-center border-2 border-[#9999FF]/70 shadow-[0_20px_50px_rgba(0,0,91,0.85),0_0_32px_rgba(153,153,255,0.35)]"
              style={{ background: 'linear-gradient(145deg, #0b0b7a 0%, #00005B 55%, #000038 100%)' }}
            >
              <span className="text-[46px] xl:text-[54px] font-black tracking-tight text-[#9999FF] leading-none font-sans drop-shadow-[0_0_12px_rgba(153,153,255,0.45)]">
                Ae
              </span>
            </div>
            <span className="absolute -top-2.5 -right-2.5 w-3.5 h-3.5 rotate-45 bg-[#9999FF] border border-white/60 shadow-[0_0_10px_rgba(153,153,255,0.9)]" />
            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-slate-950 border border-[#9999FF]/45 text-[9px] font-mono font-bold text-[#c4c4ff] whitespace-nowrap">
              60 FPS
            </span>
          </div>
        </DraggableFloat>

        {/* 2) Roaming Graph Editor Speed Curve Card */}
        <DraggableFloat
          containerRef={heroRef}
          initX={0.78}
          initY={0.16}
          initVx={-12}
          initVy={10}
          initAngle={6}
        >
          <div className="w-48 sm:w-52 rounded-2xl border border-[#9999FF]/35 bg-slate-950/90 p-3 shadow-[0_20px_45px_rgba(0,0,0,0.75)] scale-[0.6] sm:scale-[0.78] lg:scale-95 xl:scale-100 origin-top-left">
            <div className="flex items-center justify-between text-[9px] font-mono mb-1">
              <span className="text-[#b8b8ff] font-bold">GRAPH EDITOR</span>
              <span className="text-red-400 font-bold">BEZIER</span>
            </div>
            <svg className="w-full h-14 sm:h-16" viewBox="0 0 180 68" fill="none">
              <line x1="8" y1="56" x2="172" y2="56" stroke="rgba(148,163,184,0.2)" strokeWidth="1" />
              <line x1="8" y1="12" x2="172" y2="12" stroke="rgba(148,163,184,0.2)" strokeWidth="1" />
              <path d="M12 56 C 58 56, 74 12, 168 12" stroke="#9999FF" strokeWidth="2.2" />
              <line x1="12" y1="56" x2="62" y2="56" stroke="#f87171" strokeWidth="1.2" strokeDasharray="3 3" />
              <line x1="168" y1="12" x2="92" y2="12" stroke="#f87171" strokeWidth="1.2" strokeDasharray="3 3" />
              <circle cx="62" cy="56" r="3" fill="#f87171" />
              <circle cx="92" cy="12" r="3" fill="#f87171" />
              <rect x="8" y="52" width="8" height="8" transform="rotate(45 12 56)" fill="#38bdf8" />
              <rect x="164" y="8" width="8" height="8" transform="rotate(45 168 12)" fill="#38bdf8" />
            </svg>
            <div className="flex justify-between text-[8px] font-mono text-slate-400 mt-0.5">
              <span>Influence: 88%</span>
              <span className="text-sky-300">Speed</span>
            </div>
          </div>
        </DraggableFloat>

        {/* 3) Roaming Mini AE Timeline Layer Card (shown sm+) */}
        <DraggableFloat
          containerRef={heroRef}
          initX={0.08}
          initY={0.62}
          initVx={11}
          initVy={-8}
          initAngle={-4}
          className="hidden sm:block"
        >
          <div className="w-52 rounded-2xl border border-slate-700/70 bg-slate-950/90 p-3 shadow-2xl scale-[0.76] lg:scale-95 xl:scale-100 origin-top-left">
            <div className="flex items-center justify-between text-[9px] font-mono mb-2">
              <span className="inline-flex items-center gap-1.5 text-white font-bold">
                <span className="w-3.5 h-3.5 rounded bg-red-600/25 border border-red-400/50 text-[8px] font-black text-red-300 flex items-center justify-center">
                  T
                </span>
                Poppins_Black
              </span>
              <span className="text-[#9999FF] font-bold">◆ F9</span>
            </div>
            <div className="relative h-5 rounded-md bg-slate-900 border border-slate-800 overflow-hidden flex items-center px-2">
              <div className="w-4/5 h-2 rounded-sm bg-gradient-to-r from-[#9999FF]/80 via-violet-500/80 to-red-500/80 relative">
                <span className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-amber-300" />
                <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2 h-2 rotate-45 bg-sky-300" />
              </div>
              <span
                className="absolute inset-y-0 left-3 w-0.5 bg-sky-400 ae-hero-cti shadow-[0_0_8px_rgba(56,189,248,0.9)]"
                style={{ animation: 'aeHeroCti 8s ease-in-out infinite', willChange: 'transform' }}
              />
            </div>
            <div className="flex justify-between items-center text-[8px] font-mono text-slate-400 mt-1.5">
              <span>00:00f</span>
              <span className="text-emerald-400">Easy Ease 88%</span>
              <span>01:00f</span>
            </div>
          </div>
        </DraggableFloat>

        {/* 4) Roaming Expressions Card (shown md+) */}
        <DraggableFloat
          containerRef={heroRef}
          initX={0.79}
          initY={0.6}
          initVx={-13}
          initVy={-9}
          initAngle={5}
          className="hidden md:block"
        >
          <div className="px-3 py-2 rounded-xl border border-emerald-500/40 bg-slate-950/90 shadow-xl flex items-center gap-2 scale-90 lg:scale-100 origin-top-left">
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-black italic">
              ƒx
            </span>
            <div>
              <div className="text-[9px] font-mono font-bold text-white leading-tight whitespace-nowrap">Expression Ready</div>
              <div className="text-[8px] font-mono text-emerald-400 whitespace-nowrap">76 Copyable Codes</div>
            </div>
          </div>
        </DraggableFloat>

        {/* 5) Roaming Micro Chips */}
        <DraggableFloat
          containerRef={heroRef}
          initX={0.2}
          initY={0.34}
          initVx={16}
          initVy={-11}
          initAngle={-5}
        >
          <span className="inline-block px-2.5 py-1 rounded-lg border border-red-500/45 bg-slate-950/90 text-[9px] font-mono font-bold text-red-300 shadow-lg scale-75 sm:scale-90 lg:scale-100 whitespace-nowrap">
            3D Extrude
          </span>
        </DraggableFloat>

        <DraggableFloat
          containerRef={heroRef}
          initX={0.72}
          initY={0.42}
          initVx={-15}
          initVy={12}
          initAngle={7}
        >
          <span className="inline-block px-2.5 py-1 rounded-lg border border-[#9999FF]/45 bg-slate-950/90 text-[9px] font-mono font-bold text-[#c4c4ff] shadow-lg scale-75 sm:scale-90 lg:scale-100 whitespace-nowrap">
            ◆ Keyframes
          </span>
        </DraggableFloat>

        {/* Drifting Diamond Keyframes (slowed down) */}
        <span
          aria-hidden
          className="absolute left-[18%] top-[30%] w-2.5 h-2.5 rotate-45 border border-[#9999FF]/60 ae-roam-el"
          style={{ animation: 'aeRoamDiamond 34s ease-in-out infinite', willChange: 'transform, opacity' }}
        />
        <span
          aria-hidden
          className="absolute right-[20%] top-[62%] w-2 h-2 rotate-45 border border-sky-400/60 ae-roam-el"
          style={{ animation: 'aeRoamDiamond 40s ease-in-out 2s infinite', willChange: 'transform, opacity' }}
        />
        <span
          aria-hidden
          className="absolute left-[45%] bottom-[18%] w-2 h-2 rotate-45 border border-red-400/60 ae-roam-el"
          style={{ animation: 'aeRoamDiamond 44s ease-in-out 4s infinite', willChange: 'transform, opacity' }}
        />
      </div>

      {/* Subtle Soft Center Backdrop Shield so Hero text stays 100% readable when elements drift behind */}
      <div
        aria-hidden
        className="absolute inset-0 z-[15] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 46% 40% at 50% 48%, rgba(2, 6, 23, 0.72) 0%, rgba(2, 6, 23, 0.35) 55%, transparent 85%)',
        }}
      />

      {/* 2. HERO CENTER CONTENT: TITLE, DESCRIPTION, SEARCH BAR, BULLETS & SCROLL ARROW */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 w-full max-w-4xl mx-auto px-4 sm:px-6 text-center my-auto flex flex-col items-center justify-center gap-3.5 sm:gap-4 pt-4 sm:pt-6"
      >
        {/* Iconic After Effects Theme Top Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/95 border border-[#9999FF]/40 shadow-[0_0_24px_rgba(153,153,255,0.2)]">
          <span
            className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black text-[#9999FF] border border-[#9999FF]/50 shrink-0"
            style={{ background: '#00005B' }}
          >
            Ae
          </span>
          <span className="text-[11px] font-mono font-bold text-[#d4d4ff] tracking-wide">
            Fonts &amp; After Effects Motion Hub
          </span>
          <span className="w-1.5 h-1.5 rotate-45 bg-red-400 shrink-0" />
        </div>

        {/* Massive Impact Title */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-[4rem] font-black tracking-tight uppercase leading-[0.98] drop-shadow-[0_4px_30px_rgba(0,0,0,0.9)]">
          <span className="block text-white">Discover & Preview</span>
          <span className="block bg-gradient-to-r from-red-500 via-rose-300 to-red-600 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(239,68,68,0.5)]">
            Beautiful Web Fonts
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed drop-shadow-md">
          Browse over <strong className="text-white font-mono font-bold">{totalFonts}+</strong> free curated fonts.
          Test live text, download full font families as ZIP, and explore 150 live After Effects text, counter &amp; card animations.
        </p>

        {/* Search Bar + Quick Buttons Group */}
        <div className="w-full max-w-xl mx-auto space-y-3 pt-0.5">
          
          {/* Main Search Input Form (Stacks cleanly on ultra-small phones) */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0 w-full bg-slate-950/95 hover:bg-slate-950 border border-slate-700/70 focus-within:border-red-500/80 rounded-2xl p-2 sm:p-1.5 transition-colors duration-200 shadow-2xl group"
          >
            <div className="flex items-center flex-1 min-w-0">
              <div className="pl-2.5 sm:pl-3.5 pr-2 text-slate-400 group-focus-within:text-red-400 transition-colors shrink-0">
                <Search className="w-4 h-4" />
              </div>

              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search fonts by name, style or tag..."
                className="w-full min-w-0 bg-transparent border-none text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-0 py-1.5 sm:py-1"
              />
            </div>

            {/* Explore Button Inside Search Bar in Signature Fiery Red */}
            <button
              type="submit"
              className="w-full sm:w-auto justify-center px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 active:bg-red-700 active:scale-95 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 shadow-[0_0_20px_rgba(239,68,68,0.5)] hover:shadow-[0_0_28px_rgba(239,68,68,0.75)] transition-all duration-200 cursor-pointer"
            >
              <span>Explore All Fonts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Quick Value Badges */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: 'easeOut' }}
            className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 text-[11px] font-mono text-slate-300"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-1 rounded-lg bg-slate-950/95 border border-slate-800 shadow-sm">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Zero Latency Preview</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-1 rounded-lg bg-slate-950/95 border border-slate-800 shadow-sm">
              <Code2 className="w-3.5 h-3.5 text-red-400" />
              <span>1-Click Family ZIP</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-1 rounded-lg bg-slate-950/95 border border-slate-800 shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Commercial Free</span>
            </span>
          </motion.div>

          {/* Interactive Scroll Down Archery Arrow Button */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35, ease: 'easeOut' }}
            className="pt-1.5 flex justify-center"
          >
            <button
              type="button"
              onClick={onOpenStudio || onExploreCatalog}
              aria-label="Scroll to Font Catalog"
              title="Explore Font Catalog"
              className="group relative w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-slate-950/90 hover:bg-slate-900 border border-slate-700/70 hover:border-red-500/80 flex items-center justify-center transition-colors duration-200 shadow-lg cursor-pointer active:scale-90"
            >
              {/* Ambient Hover Halo */}
              <div className="absolute inset-0 rounded-full bg-red-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              {/* Stacked Archery Down Chevrons */}
              <div className="flex flex-col items-center -space-y-2 relative z-10 transition-transform duration-300 group-hover:translate-y-1">
                <ChevronDown className="w-4 h-4 text-red-500/40 group-hover:text-red-400/70 transition-colors" />
                <ChevronDown className="w-4.5 h-4.5 text-red-400 group-hover:text-white transition-colors drop-shadow-[0_0_8px_rgba(239,68,68,0.9)]" />
              </div>
            </button>
          </motion.div>

        </div>
      </motion.div>

      {/* 3. HERO BOTTOM STATS & SOCIAL LINKS */}
      <motion.div
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 w-full px-4 sm:px-6 lg:px-[2cm] pb-3.5 sm:pb-4 pt-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-white/15 pt-3 sm:pt-3">
          
          {/* Left Side Metrics with Smooth Animated Count-Up */}
          <div className="flex items-center gap-3.5 sm:gap-8 lg:gap-10 text-left">
            <div>
              <div className="text-xl sm:text-2xl md:text-3xl font-black font-mono text-white tracking-tight leading-none">
                <AnimatedCounter target={totalFonts} duration={2400} suffix="+" />
              </div>
              <p className="text-[10px] sm:text-xs font-sans font-medium text-slate-400 mt-1 whitespace-nowrap">
                <span className="hidden xs:inline">Free Curated </span>Fonts
              </p>
            </div>

            <div className="h-6 sm:h-7 w-[1px] bg-slate-800" />

            <div>
              <div className="text-xl sm:text-2xl md:text-3xl font-black font-mono text-white tracking-tight leading-none">
                <AnimatedCounter target={categoriesCount} duration={2000} suffix="+" />
              </div>
              <p className="text-[10px] sm:text-xs font-sans font-medium text-slate-400 mt-1 whitespace-nowrap">
                Categories
              </p>
            </div>

            <div className="h-6 sm:h-7 w-[1px] bg-slate-800" />

            <div>
              <div className="text-xl sm:text-2xl md:text-3xl font-black font-mono text-red-400 tracking-tight leading-none">
                <AnimatedCounter target={100} duration={2200} suffix="%" />
              </div>
              <p className="text-[10px] sm:text-xs font-sans font-medium text-slate-400 mt-1 whitespace-nowrap">
                <span className="hidden xs:inline">Commercial </span>Free
              </p>
            </div>
          </div>

          {/* Right Side Social Links Badges with Cascading Red Water Fill Animation */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <span className="text-[10px] sm:text-[10px] font-mono text-slate-400 uppercase font-bold mr-1 hidden md:inline">
              Community:
            </span>

            {/* GitHub */}
            <a
              href="https://github.com/Jaydip840"
              target="_blank"
              rel="noopener noreferrer"
              className="social-liquid-btn w-8 h-8 sm:w-8 sm:h-8 md:w-9 md:h-9 flex items-center justify-center cursor-pointer group"
              title="GitHub (@Jaydip840)"
            >
              <div className="liquid-water" style={{ animationDelay: '0s' }} />
              <svg className="w-4 h-4 sm:w-4 sm:h-4 fill-white relative z-10 drop-shadow transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
            </a>

            {/* YouTube */}
            <a
              href="https://www.youtube.com/@motioneditsNFE"
              target="_blank"
              rel="noopener noreferrer"
              className="social-liquid-btn w-8 h-8 sm:w-8 sm:h-8 md:w-9 md:h-9 flex items-center justify-center cursor-pointer group"
              title="YouTube (@motioneditsNFE)"
            >
              <div className="liquid-water" style={{ animationDelay: '2s' }} />
              <svg className="w-4 h-4 sm:w-4 sm:h-4 fill-white relative z-10 drop-shadow transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </a>

            {/* Instagram */}
            <a
              href="https://www.instagram.com/motionedits_840?utm_source=ig_web_button_share_sheet&igsi=ZDNlZDc0MzIxNw=="
              target="_blank"
              rel="noopener noreferrer"
              className="social-liquid-btn w-8 h-8 sm:w-8 sm:h-8 md:w-9 md:h-9 flex items-center justify-center cursor-pointer group"
              title="Instagram (@motionedits_840)"
            >
              <div className="liquid-water" style={{ animationDelay: '4s' }} />
              <svg className="w-4 h-4 sm:w-4 sm:h-4 fill-white relative z-10 drop-shadow transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
          </div>

        </div>
      </motion.div>

    </section>
  );
};
