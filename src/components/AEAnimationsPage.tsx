import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clapperboard,
  RotateCcw,
  Search,
  X,
  Copy,
  Check,
  Sparkles,
  BookOpen,
  Sliders,
  Lightbulb,
  Code2,
  Play,
  Pause,
  Clock,
  Film,
  Zap,
  Box,
  Layers,
} from 'lucide-react';
import { CardPreview } from './CardPreview';
import {
  AE_ANIMATIONS,
  AE_ANIMATION_CATEGORIES,
  AEAnimationItem,
  AEAnimationCategory,
  AEDifficulty,
} from '../data/aeAnimations';
import { FontItem } from '../types/font';
import { loadFontFace, loadFontFaceAsync } from '../utils/fontLoader';
import { CustomDropdown, DropdownOption } from './CustomDropdown';

interface AEAnimationsPageProps {
  fonts: FontItem[];
}

const PREVIEW_TEXT = 'ANIMATION';
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*';

const DIFFICULTY_STYLES: Record<AEDifficulty, string> = {
  Beginner: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Intermediate: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Advanced: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

interface Solid3DTextProps {
  text: string;
  fontStyle: React.CSSProperties;
  frontColor?: string;
  sideColors: string[];
  layers?: number;
  depthStep?: number;
  glowColor?: string;
  className?: string;
  animationStyle?: React.CSSProperties;
}

/**
 * Renders genuine multi-layer stacked 3D extruded typography using translateZ layers
 * inside transform-style: preserve-3d so side walls remain thick & visible during 3D rotation.
 */
const Solid3DText: React.FC<Solid3DTextProps> = React.memo(({
  text,
  fontStyle,
  frontColor = '#ffffff',
  sideColors,
  layers = 6,
  depthStep = 2.6,
  glowColor,
  className = '',
  animationStyle = {},
}) => {
  const depthIndices = useMemo(() => Array.from({ length: layers }, (_, i) => i + 1), [layers]);
  const lastSide = sideColors[sideColors.length - 1] || '#450a0a';

  return (
    <div
      className={`relative inline-block uppercase select-none [transform-style:preserve-3d] ${className}`}
      style={{
        ...fontStyle,
        letterSpacing: '0.06em',
        ...animationStyle,
      }}
    >
      {/* Optimized stacked 3D extrusion wall slices (GPU-friendly) */}
      {depthIndices.map((idx) => {
        const colorIdx = Math.min(
          sideColors.length - 1,
          Math.floor(((idx - 1) / layers) * sideColors.length)
        );
        const zOffset = -idx * depthStep;
        return (
          <span
            key={idx}
            aria-hidden
            className="absolute inset-0 pointer-events-none whitespace-nowrap"
            style={{
              color: sideColors[colorIdx],
              transform: `translate3d(0, 0, ${zOffset}px)`,
            }}
          >
            {text}
          </span>
        );
      })}

      {/* Front specular face with smooth depth fill shadow */}
      <span
        className="relative z-10 inline-block whitespace-nowrap"
        style={{
          color: frontColor,
          transform: 'translate3d(0, 0, 1px)',
          textShadow: glowColor
            ? `0 2px 0 ${lastSide}, 0 0 12px ${glowColor}aa, 0 8px 18px rgba(0,0,0,0.75)`
            : `0 2px 0 ${lastSide}, 0 8px 18px rgba(0,0,0,0.75)`,
        }}
      >
        {text}
      </span>
    </div>
  );
});

const COUNTER_IDS = new Set([
  'counter-comma-separator',
  'counter-currency-usd',
  'counter-currency-inr',
  'counter-short-suffix',
  'counter-decimal-rating',
  'counter-stopwatch-timer',
  'counter-countdown-clock',
  'counter-hhmmss-timecode',
  'counter-odometer-slot',
  'counter-year-timeline',
  'counter-plus-followers',
  'counter-temperature-unit',
  'counter-countdown-321',
  'counter-progress-bar',
  'counter-dual-split-ratio',
  'counter-stock-delta',
  'counter-binary-matrix',
  'counter-countdown-days',
  'counter-circular-donut',
]);

const formatIndianINR = (num: number): string => {
  const s = Math.round(num).toString();
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  if (!rest) return `₹${last3}`;
  return `₹${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last3}`;
};

const formatCommas = (num: number): string =>
  Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const pad2 = (n: number): string => (n < 10 ? `0${n}` : `${n}`);

interface CounterPreviewProps {
  id: string;
  baseStyle: React.CSSProperties;
  speed: number;
  isPaused: boolean;
  replaySeed: number;
  durationSec: number;
}

const CounterPreview: React.FC<CounterPreviewProps> = React.memo(({
  id,
  baseStyle,
  speed,
  isPaused,
  replaySeed,
  durationSec,
}) => {
  const [progress, setProgress] = useState(1);
  const [rawElapsed, setRawElapsed] = useState(0);

  useEffect(() => {
    if (isPaused) {
      setProgress(1);
      return;
    }
    const runMs = Math.max(700, durationSec * 680 / speed);
    const holdMs = Math.max(400, 750 / speed);
    const totalMs = runMs + holdMs;
    const start = performance.now();
    setProgress(0);
    setRawElapsed(0);

    const timer = window.setInterval(() => {
      const nowElapsed = (performance.now() - start) / 1000;
      setRawElapsed(nowElapsed * speed);
      const cycle = (performance.now() - start) % totalMs;
      if (cycle >= runMs) {
        setProgress(1);
      } else {
        const t = cycle / runMs;
        setProgress(1 - Math.pow(1 - t, 3));
      }
    }, 40);

    return () => window.clearInterval(timer);
  }, [id, speed, isPaused, replaySeed, durationSec]);

  const numStyle: React.CSSProperties = {
    ...baseStyle,
    fontVariantNumeric: 'tabular-nums',
    letterSpacing: '0.02em',
  };

  switch (id) {
    case 'counter-comma-separator':
      return (
        <div className="text-center select-none" style={numStyle}>
          {formatCommas(progress * 1000000)}
        </div>
      );

    case 'counter-currency-usd': {
      const val = progress * 9999.99;
      const [intPart, decPart] = val.toFixed(2).split('.');
      return (
        <div className="text-center select-none" style={{ ...numStyle, color: '#4ade80' }}>
          ${intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.{decPart}
        </div>
      );
    }

    case 'counter-currency-inr':
      return (
        <div className="text-center select-none" style={{ ...numStyle, color: '#facc15' }}>
          {formatIndianINR(progress * 1000000)}
        </div>
      );

    case 'counter-short-suffix': {
      const raw = progress * 2400000;
      const label =
        raw >= 1e6 ? `${(raw / 1e6).toFixed(1)}M` : raw >= 1e3 ? `${(raw / 1e3).toFixed(1)}K` : `${Math.round(raw)}`;
      return (
        <div className="flex flex-col items-center gap-0.5 select-none">
          <div style={{ ...numStyle, color: '#ffffff' }}>{label}</div>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-red-400">VIEWS</span>
        </div>
      );
    }

    case 'counter-decimal-rating':
      return (
        <div className="flex items-center justify-center gap-2 select-none" style={{ ...numStyle, color: '#facc15' }}>
          <span>{(progress * 4.9).toFixed(1)}</span>
          <span className="text-[0.65em] text-amber-300">★</span>
          <span className="text-[0.42em] text-slate-400 font-mono">/ 5.0</span>
        </div>
      );

    case 'counter-stopwatch-timer': {
      const t = isPaused ? 5.42 : rawElapsed % 60;
      const mins = Math.floor(t / 60);
      const secs = Math.floor(t % 60);
      const cs = Math.floor((t % 1) * 100);
      return (
        <div className="text-center select-none" style={{ ...numStyle, color: '#e2e8f0' }}>
          {pad2(mins)}:{pad2(secs)}
          <span className="text-red-400">.{pad2(cs)}</span>
        </div>
      );
    }

    case 'counter-countdown-clock': {
      const rem = isPaused ? 0 : Math.max(0, 10 - (rawElapsed % 12));
      const secs = Math.ceil(rem);
      const urgent = secs <= 3;
      return (
        <div
          className="text-center select-none transition-colors duration-200"
          style={{
            ...numStyle,
            color: urgent ? '#ef4444' : '#ffffff',
            textShadow: urgent ? '0 0 18px rgba(239,68,68,0.65)' : 'none',
          }}
        >
          00:{pad2(secs)}
        </div>
      );
    }

    case 'counter-hhmmss-timecode': {
      const t = isPaused ? 4.5 : rawElapsed;
      const secs = Math.floor(t) % 60;
      const mins = Math.floor(t / 60) % 60;
      const frames = Math.floor((t % 1) * 24);
      return (
        <div className="inline-flex items-center gap-2.5 select-none">
          <span
            className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0"
            style={{
              boxShadow: '0 0 10px rgba(239,68,68,0.9)',
              animation: isPaused ? undefined : 'aeRecBlink 1s steps(1, end) infinite',
            }}
          />
          <span
            className="font-mono tracking-wider"
            style={{
              ...numStyle,
              fontSize: 'clamp(16px, 2.3vw, 24px)',
              color: '#f8fafc',
            }}
          >
            01:{pad2(mins)}:{pad2(secs)}:{pad2(frames)}
          </span>
        </div>
      );
    }

    case 'counter-odometer-slot': {
      const val = Math.round(progress * 9482);
      const digits = val.toString().padStart(4, '0').split('');
      return (
        <div className="inline-flex items-center gap-1 select-none" style={numStyle}>
          {digits.map((d, i) => (
            <div
              key={i}
              className="w-[0.92em] h-[1.22em] overflow-hidden rounded-lg bg-slate-900 border border-slate-700/80 relative flex items-center justify-center shadow-inner"
            >
              <div
                className="flex flex-col items-center transition-transform duration-150 ease-out"
                style={{
                  transform: `translateY(${(4.5 - Number(d)) * 1.22}em)`,
                  lineHeight: '1.22em',
                }}
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <span key={n} className="block h-[1.22em] text-white">
                    {n}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }

    case 'counter-year-timeline': {
      const year = Math.round(1990 + progress * (2026 - 1990));
      return (
        <div className="flex flex-col items-center gap-1 select-none">
          <div style={numStyle}>{year}</div>
          <div className="w-28 h-1 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-red-500 rounded-full origin-left"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
        </div>
      );
    }

    case 'counter-plus-followers': {
      const count = Math.round(progress * 100);
      const hit = progress >= 0.99;
      return (
        <div
          className="text-center select-none"
          style={{
            ...numStyle,
            color: hit ? '#facc15' : '#ffffff',
            animation: hit && !isPaused ? 'aeMilestonePop 0.9s ease-out infinite' : undefined,
          }}
        >
          {count}K<span className="text-red-500">+</span>
        </div>
      );
    }

    case 'counter-temperature-unit': {
      const val = Math.round(progress * 42);
      return (
        <div className="inline-flex items-baseline gap-1 select-none" style={numStyle}>
          <span className="text-sky-300">{val}</span>
          <span className="text-[0.55em] text-slate-300 font-mono">°C</span>
        </div>
      );
    }

    case 'counter-countdown-321': {
      const list = ['3', '2', '1', 'GO!'];
      const step = Math.max(0.45, 0.7 / speed);
      const idx = isPaused ? 3 : Math.floor(rawElapsed / step) % list.length;
      const val = list[idx];
      return (
        <div
          key={val}
          className="text-center select-none"
          style={{
            ...numStyle,
            color: val === 'GO!' ? '#4ade80' : '#ef4444',
            textShadow: val === 'GO!' ? '0 0 22px rgba(74,222,128,0.65)' : '0 0 20px rgba(239,68,68,0.65)',
            animation: isPaused ? undefined : `aeCountdownSlam ${step}s cubic-bezier(0.16, 1, 0.3, 1) forwards`,
          }}
        >
          {val}
        </div>
      );
    }

    case 'counter-progress-bar': {
      const pct = Math.round(progress * 100);
      return (
        <div className="w-full max-w-[230px] flex flex-col gap-2 select-none">
          <div className="flex items-baseline justify-between font-mono">
            <span className="text-[10px] uppercase tracking-widest text-slate-400">Loading</span>
            <span className="text-lg font-black text-white" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {pct}%
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-800 border border-slate-700/80 overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-600 via-amber-400 to-emerald-400 origin-left"
              style={{ transform: `scaleX(${Math.max(0.02, progress)})` }}
            />
          </div>
        </div>
      );
    }

    case 'counter-dual-split-ratio': {
      const val = Math.round(progress * 84);
      return (
        <div className="inline-flex items-baseline gap-1.5 select-none" style={numStyle}>
          <span className="text-white">{val}</span>
          <span className="text-red-500 text-[0.75em]">/</span>
          <span className="text-slate-400 text-[0.75em]">100</span>
        </div>
      );
    }

    case 'counter-stock-delta': {
      const v = isPaused ? 12.4 : -8.5 + progress * 20.9;
      const positive = v >= 0;
      return (
        <div
          className="inline-flex items-center gap-1.5 select-none transition-colors duration-150"
          style={{
            ...numStyle,
            color: positive ? '#4ade80' : '#f87171',
            textShadow: positive ? '0 0 14px rgba(74,222,128,0.45)' : '0 0 14px rgba(248,113,113,0.45)',
          }}
        >
          <span className="text-[0.65em]">{positive ? '▲' : '▼'}</span>
          <span>
            {positive ? '+' : ''}
            {v.toFixed(1)}%
          </span>
        </div>
      );
    }

    case 'counter-binary-matrix': {
      const n = Math.round(progress * 255);
      const bin = n.toString(2).padStart(8, '0');
      const hex = `0x${n.toString(16).toUpperCase().padStart(2, '0')}`;
      return (
        <div className="flex flex-col items-center gap-1 font-mono select-none">
          <span className="text-lg sm:text-xl font-black text-emerald-400 tracking-widest" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {hex}
          </span>
          <span className="text-[11px] font-bold text-emerald-300/80 tracking-[0.2em]" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {bin}
          </span>
        </div>
      );
    }

    case 'counter-countdown-days': {
      const total = 225489; // 2d 14h 38m 09s
      const rem = isPaused ? total : Math.max(0, Math.floor(total - rawElapsed * 37));
      const d = Math.floor(rem / 86400);
      const h = Math.floor((rem % 86400) / 3600);
      const m = Math.floor((rem % 3600) / 60);
      const s = rem % 60;
      const units = [
        { v: pad2(d), l: 'D' },
        { v: pad2(h), l: 'H' },
        { v: pad2(m), l: 'M' },
        { v: pad2(s), l: 'S' },
      ];
      return (
        <div className="inline-flex items-center gap-1.5 font-mono select-none" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {units.map((u, i) => (
            <div
              key={i}
              className="px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-center min-w-[44px]"
            >
              <div className="text-base sm:text-lg font-black text-white leading-none">{u.v}</div>
              <div className="text-[9px] text-emerald-400 font-bold mt-0.5">{u.l}</div>
            </div>
          ))}
        </div>
      );
    }

    case 'counter-circular-donut': {
      const pct = Math.round(progress * 88);
      const radius = 38;
      const circ = 2 * Math.PI * radius;
      const offset = circ * (1 - pct / 100);
      return (
        <div className="relative w-24 h-24 flex items-center justify-center select-none">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
            <circle cx="48" cy="48" r={radius} fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="8" />
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              stroke="#10b981"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
            />
          </svg>
          <span
            className="absolute text-lg font-black font-mono text-white"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {pct}%
          </span>
        </div>
      );
    }

    default:
      return null;
  }
});

interface AETextPreviewProps {
  animation: AEAnimationItem;
  fontFamily: string;
  fontSize: number;
  speed: number;
  isPaused?: boolean;
  replaySeed: number;
  large?: boolean;
}

const AETextPreview: React.FC<AETextPreviewProps> = React.memo(({
  animation,
  fontFamily,
  fontSize,
  speed,
  isPaused = false,
  replaySeed,
  large = false,
}) => {
  const displayText = PREVIEW_TEXT;
  const chars = useMemo(() => displayText.split(''), [displayText]);
  const words = useMemo(() => displayText.split(/\s+/), [displayText]);
  const effectiveDuration = Math.max(0.5, animation.durationSec / speed);

  const [typedCount, setTypedCount] = useState(displayText.length);
  const [scrambledText, setScrambledText] = useState(displayText);
  const [flickerOpacity, setFlickerOpacity] = useState(1);
  const [hormoziIdx, setHormoziIdx] = useState(0);
  const [counterVal, setCounterVal] = useState(100);

  useEffect(() => {
    if (animation.id !== 'typewriter-cursor' || isPaused) return;
    let index = 0;
    let holding = false;
    let holdTicks = 0;
    const stepMs = Math.max(35, 95 / speed);

    setTypedCount(0);
    const timer = window.setInterval(() => {
      if (!holding) {
        index++;
        setTypedCount(index);
        if (index >= displayText.length) {
          holding = true;
          holdTicks = 0;
        }
      } else {
        holdTicks++;
        if (holdTicks >= 16) {
          holding = false;
          index = 0;
          setTypedCount(0);
        }
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [animation.id, displayText, speed, isPaused, replaySeed]);

  useEffect(() => {
    if (animation.id !== 'text-decode-scramble' || isPaused) return;
    let frame = 0;
    const totalFrames = displayText.length * 3 + 18;
    const stepMs = Math.max(25, 55 / speed);

    const timer = window.setInterval(() => {
      frame = (frame + 1) % totalFrames;
      const revealed = Math.floor(frame / 3);
      if (revealed >= displayText.length) {
        setScrambledText(displayText);
      } else {
        const next = displayText
          .split('')
          .map((ch, idx) => {
            if (ch === ' ') return ' ';
            if (idx < revealed) return ch;
            return SCRAMBLE_CHARS[(idx * 7 + frame * 3 + Math.floor(Math.random() * SCRAMBLE_CHARS.length)) % SCRAMBLE_CHARS.length];
          })
          .join('');
        setScrambledText(next);
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [animation.id, displayText, speed, isPaused, replaySeed]);

  useEffect(() => {
    if (animation.id !== 'flicker-opacity-jitter' || isPaused) return;
    let tick = 0;
    const stepMs = Math.max(40, 80 / speed);

    const timer = window.setInterval(() => {
      tick = (tick + 1) % 30;
      if (tick < 14) {
        const r = Math.random();
        setFlickerOpacity(r > 0.35 ? 1 : r > 0.15 ? 0.18 : 0.55);
      } else {
        setFlickerOpacity(1);
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [animation.id, speed, isPaused, replaySeed]);

  useEffect(() => {
    if (animation.id !== 'hormozi-highlight-pop' || isPaused) return;
    let idx = 0;
    const stepMs = Math.max(160, 380 / speed);
    setHormoziIdx(0);
    const timer = window.setInterval(() => {
      idx = (idx + 1) % 3;
      setHormoziIdx(idx);
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [animation.id, speed, isPaused, replaySeed]);

  useEffect(() => {
    if (animation.id !== 'rolling-number-ticker' || isPaused) return;
    const durationMs = Math.max(600, 1500 / speed);
    const holdMs = Math.max(350, 750 / speed);
    const totalMs = durationMs + holdMs;
    const start = performance.now();
    setCounterVal(0);

    const timer = window.setInterval(() => {
      const elapsed = (performance.now() - start) % totalMs;
      if (elapsed >= durationMs) {
        setCounterVal(100);
      } else {
        const t = elapsed / durationMs;
        const eased = 1 - Math.pow(1 - t, 3);
        setCounterVal(Math.round(eased * 100));
      }
    }, 33);

    return () => window.clearInterval(timer);
  }, [animation.id, speed, isPaused, replaySeed]);

  const resolvedSize = large
    ? `clamp(30px, 5.2vw, ${Math.max(fontSize + 20, 56)}px)`
    : `clamp(20px, 3.2vw, ${fontSize}px)`;

  const baseStyle: React.CSSProperties = {
    fontFamily: fontFamily ? `"${fontFamily}", "Poppins", sans-serif` : '"Poppins", sans-serif',
    fontSize: resolvedSize,
    fontWeight: 400,
    fontStyle: 'normal',
    color: '#ffffff',
    lineHeight: 1.1,
  };

  const pauseStyle: React.CSSProperties = isPaused ? { animationPlayState: 'paused' } : {};
  const layers = large ? 10 : 6;
  const depthStep = large ? 2.4 : 2.3;

  // Lightweight static render when card is scrolled off-screen or paused behind modal
  if (animation.category === 'Cards & UI') {
    return (
      <CardPreview
        id={animation.id}
        speed={speed}
        isPaused={isPaused}
        replaySeed={replaySeed}
        durationSec={animation.durationSec}
      />
    );
  }

  if (isPaused && !large) {
    if (COUNTER_IDS.has(animation.id)) {
      return (
        <CounterPreview
          id={animation.id}
          baseStyle={baseStyle}
          speed={speed}
          isPaused={true}
          replaySeed={replaySeed}
          durationSec={animation.durationSec}
        />
      );
    }
    const is3DStatic = animation.category === '3D & Flip';
    return (
      <div
        className="text-center uppercase select-none whitespace-nowrap"
        style={{
          ...baseStyle,
          letterSpacing: '0.06em',
          textShadow: is3DStatic
            ? '0 1px 0 #ef4444, 0 2px 0 #dc2626, 0 3px 0 #991b1b, 0 4px 0 #7f1d1d, 0 5px 0 #450a0a, 0 10px 18px rgba(0,0,0,0.8)'
            : 'none',
          transform: is3DStatic ? 'perspective(700px) rotateY(-14deg) rotateX(8deg)' : undefined,
        }}
      >
        {displayText}
      </div>
    );
  }

  if (COUNTER_IDS.has(animation.id)) {
    return (
      <CounterPreview
        id={animation.id}
        baseStyle={baseStyle}
        speed={speed}
        isPaused={isPaused}
        replaySeed={replaySeed}
        durationSec={animation.durationSec}
      />
    );
  }

  switch (animation.id) {
    // ============ SOLID 3D EXTRUDED ANIMATIONS (24) ============
    case '3d-extruded-orbit':
      return (
        <Solid3DText
          text={displayText}
          fontStyle={baseStyle}
          frontColor="#ffffff"
          sideColors={['#ef4444', '#dc2626', '#991b1b', '#7f1d1d', '#450a0a']}
          layers={layers}
          depthStep={depthStep}
          glowColor="#ef4444"
          animationStyle={{
            animation: `ae3dExtrudeOrbit ${effectiveDuration * 1.15}s ease-in-out infinite`,
            ...pauseStyle,
          }}
        />
      );

    case '3d-isometric-tilt':
      return (
        <div className="flex flex-col items-center justify-center [perspective:700px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#f8fafc"
            sideColors={['#94a3b8', '#64748b', '#475569', '#334155', '#1e293b']}
            layers={layers}
            depthStep={depthStep}
            glowColor="#38bdf8"
            animationStyle={{
              animation: `ae3dIsometricFloat ${effectiveDuration * 1.1}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          />
          <div
            className="w-3/4 h-2.5 rounded-full bg-black/70"
            style={{
              animation: `ae3dExtrudeShadow ${effectiveDuration * 1.1}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-tunnel-fly':
      return (
        <div key={replaySeed} className="[perspective:600px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#fef08a"
            sideColors={['#f59e0b', '#d97706', '#b45309', '#78350f', '#451a03']}
            layers={layers}
            depthStep={depthStep}
            glowColor="#f59e0b"
            animationStyle={{
              animation: `ae3dTunnelFly ${effectiveDuration * 1.35}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-bevel-flip':
      return (
        <div key={replaySeed} className="[perspective:750px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#f1f5f9"
            sideColors={['#cbd5e1', '#94a3b8', '#64748b', '#334155', '#0f172a']}
            layers={layers + 2}
            depthStep={depthStep}
            glowColor="#94a3b8"
            animationStyle={{
              animation: `ae3dBevelFlip ${effectiveDuration * 1.45}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-gold-luxury-spin':
      return (
        <div className="[perspective:750px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#fef08a"
            sideColors={['#facc15', '#eab308', '#ca8a04', '#a16207', '#713f12']}
            layers={layers + 2}
            depthStep={depthStep}
            glowColor="#facc15"
            animationStyle={{
              animation: `ae3dGoldSpin ${effectiveDuration * 1.15}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-cyber-neon-extrude':
      return (
        <div className="[perspective:750px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#e0f2fe"
            sideColors={['#22d3ee', '#06b6d4', '#8b5cf6', '#db2777', '#831843']}
            layers={layers + 2}
            depthStep={depthStep}
            glowColor="#22d3ee"
            animationStyle={{
              animation: `ae3dCyberSpin ${effectiveDuration * 1.4}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-cube-tumble':
      return (
        <div className="[perspective:750px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#ffffff"
            sideColors={['#f43f5e', '#e11d48', '#be123c', '#881337', '#4c0519']}
            layers={layers + 4}
            depthStep={depthStep * 1.1}
            glowColor="#f43f5e"
            animationStyle={{
              animation: `ae3dCubeTumble ${effectiveDuration * 1.3}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-diagonal-slam':
      return (
        <div key={replaySeed} className="[perspective:700px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#ffffff"
            sideColors={['#fb7185', '#ef4444', '#b91c1c', '#7f1d1d', '#450a0a']}
            layers={layers}
            depthStep={depthStep}
            glowColor="#ef4444"
            animationStyle={{
              animation: `ae3dDiagonalSlam ${effectiveDuration * 1.5}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-carousel-ring':
      return (
        <div className="[perspective:850px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#f3e8ff"
            sideColors={['#c084fc', '#a855f7', '#7e22ce', '#581c87', '#3b0764']}
            layers={layers}
            depthStep={depthStep}
            glowColor="#a855f7"
            animationStyle={{
              animation: `ae3dCarousel ${effectiveDuration * 1.25}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-fire-ember-block':
      return (
        <div className="[perspective:700px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#fef08a"
            sideColors={['#fb923c', '#f97316', '#ea580c', '#c2410c', '#7f1d1d']}
            layers={layers + 2}
            depthStep={depthStep}
            glowColor="#f97316"
            animationStyle={{
              animation: `ae3dFirePulse ${effectiveDuration * 1.2}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-ice-glass-prism':
      return (
        <div className="[perspective:750px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#f0f9ff"
            sideColors={['#7dd3fc', '#38bdf8', '#0284c7', '#0369a1', '#0c4a6e']}
            layers={layers + 2}
            depthStep={depthStep}
            glowColor="#38bdf8"
            animationStyle={{
              animation: `ae3dIceFloat ${effectiveDuration * 1.15}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-perspective-rise':
      return (
        <div key={replaySeed} className="[perspective:650px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#ffffff"
            sideColors={['#94a3b8', '#64748b', '#ef4444', '#991b1b', '#450a0a']}
            layers={layers + 1}
            depthStep={depthStep}
            glowColor="#ef4444"
            className="origin-bottom"
            animationStyle={{
              animation: `ae3dHorizonRise ${effectiveDuration * 1.35}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-wave-ribbon':
      return (
        <div className="py-3 flex flex-wrap justify-center [perspective:650px] [transform-style:preserve-3d]" style={baseStyle}>
          {chars.map((ch, i) => (
            <span
              key={i}
              className="inline-block whitespace-pre"
              style={{
                textShadow:
                  '0 1px 0 #ef4444, 0 2px 0 #dc2626, 0 3px 0 #b91c1c, 0 4px 0 #991b1b, 0 5px 0 #7f1d1d, 0 6px 0 #450a0a, 0 12px 18px rgba(0,0,0,0.8)',
                animation: `ae3dWaveRibbon ${effectiveDuration * 0.85}s ease-in-out ${i * (0.08 / speed)}s infinite`,
                ...pauseStyle,
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      );

    case '3d-accordion-fold':
      return (
        <div key={replaySeed} className="py-2 flex flex-wrap justify-center [perspective:650px]" style={baseStyle}>
          {chars.map((ch, i) => (
            <motion.span
              key={i}
              initial={{ rotateY: -105, opacity: 0 }}
              animate={isPaused ? { rotateY: 0, opacity: 1 } : { rotateY: [-105, 0, 0, -105], opacity: [0, 1, 1, 0] }}
              transition={{
                duration: effectiveDuration * 1.4,
                delay: i * (0.055 / speed),
                repeat: isPaused ? 0 : Infinity,
                repeatDelay: 0.25 / speed,
                times: [0, 0.3, 0.8, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                transformOrigin: 'left center',
                textShadow:
                  '0 1px 0 #94a3b8, 0 2px 0 #64748b, 0 3px 0 #475569, 0 4px 0 #334155, 0 5px 0 #0f172a, 0 10px 18px rgba(0,0,0,0.8)',
              }}
              className="inline-block whitespace-pre"
            >
              {ch}
            </motion.span>
          ))}
        </div>
      );

    case '3d-depth-scatter':
      return (
        <div key={replaySeed} className="py-2 flex flex-wrap justify-center [perspective:700px]" style={baseStyle}>
          {chars.map((ch, i) => {
            const scatterX = (i % 2 === 0 ? 1 : -1) * (((i * 17) % 38) + 12);
            const scatterY = (i % 3 === 0 ? -1 : 1) * (((i * 13) % 28) + 10);
            const scatterRotX = i % 2 === 0 ? 55 : -55;
            const scatterRotY = i % 3 === 0 ? -65 : 65;
            return (
              <motion.span
                key={i}
                initial={{ opacity: 0, x: scatterX, y: scatterY, rotateX: scatterRotX, rotateY: scatterRotY }}
                animate={
                  isPaused
                    ? { opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0 }
                    : {
                        opacity: [0, 1, 1, 0],
                        x: [scatterX, 0, 0, -scatterX * 0.5],
                        y: [scatterY, 0, 0, -scatterY * 0.5],
                        rotateX: [scatterRotX, 0, 0, 35],
                        rotateY: [scatterRotY, 0, 0, -35],
                        scale: [1.55, 1, 1, 0.85],
                      }
                }
                transition={{
                  duration: effectiveDuration * 1.45,
                  delay: (i % 5) * (0.05 / speed),
                  repeat: isPaused ? 0 : Infinity,
                  repeatDelay: 0.3 / speed,
                  times: [0, 0.32, 0.82, 1],
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  textShadow:
                    '0 1px 0 #dc2626, 0 2px 0 #b91c1c, 0 3px 0 #991b1b, 0 4px 0 #7f1d1d, 0 5px 0 #450a0a, 0 12px 20px rgba(0,0,0,0.85)',
                }}
                className="inline-block whitespace-pre"
              >
                {ch}
              </motion.span>
            );
          })}
        </div>
      );

    case '3d-flip-x':
      return (
        <div key={replaySeed} className="py-2 flex flex-wrap justify-center [perspective:600px]" style={baseStyle}>
          {chars.map((ch, i) => (
            <motion.span
              key={i}
              initial={{ rotateX: -90, opacity: 0 }}
              animate={isPaused ? { rotateX: 0, opacity: 1 } : { rotateX: [-90, 0, 0, 90], opacity: [0, 1, 1, 0] }}
              transition={{
                duration: effectiveDuration * 1.4,
                delay: i * (0.045 / speed),
                repeat: isPaused ? 0 : Infinity,
                repeatDelay: 0.3 / speed,
                times: [0, 0.3, 0.8, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                textShadow:
                  '0 1px 0 #64748b, 0 2px 0 #475569, 0 3px 0 #334155, 0 4px 0 #1e293b, 0 5px 0 #0f172a, 0 10px 18px rgba(0,0,0,0.8)',
              }}
              className="inline-block whitespace-pre"
            >
              {ch}
            </motion.span>
          ))}
        </div>
      );

    case '3d-swivel-y':
      return (
        <div key={replaySeed} className="py-2 flex flex-wrap justify-center [perspective:600px]" style={baseStyle}>
          {chars.map((ch, i) => (
            <motion.span
              key={i}
              initial={{ rotateY: 90, opacity: 0 }}
              animate={isPaused ? { rotateY: 0, opacity: 1 } : { rotateY: [90, 0, 0, -90], opacity: [0, 1, 1, 0] }}
              transition={{
                duration: effectiveDuration * 1.4,
                delay: i * (0.045 / speed),
                repeat: isPaused ? 0 : Infinity,
                repeatDelay: 0.3 / speed,
                times: [0, 0.3, 0.8, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                textShadow:
                  '0 1px 0 #ef4444, 0 2px 0 #dc2626, 0 3px 0 #b91c1c, 0 4px 0 #7f1d1d, 0 10px 18px rgba(0,0,0,0.8)',
              }}
              className="inline-block whitespace-pre"
            >
              {ch}
            </motion.span>
          ))}
        </div>
      );

    case 'pendulum-swing-drop':
      return (
        <div key={replaySeed} className="[perspective:650px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#ffffff"
            sideColors={['#fb923c', '#ef4444', '#b91c1c', '#7f1d1d', '#450a0a']}
            layers={layers - 1}
            depthStep={depthStep}
            glowColor="#ef4444"
            className="origin-top"
            animationStyle={{
              animation: `aePendulum ${effectiveDuration * 1.65}s ease-out infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-neon-red-block':
      return (
        <div className="[perspective:750px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#ffffff"
            sideColors={['#ef4444', '#dc2626', '#991b1b', '#7f1d1d', '#450a0a']}
            layers={layers + 3}
            depthStep={depthStep * 1.05}
            glowColor="#dc2626"
            animationStyle={{
              animation: `ae3dCinemaRed ${effectiveDuration * 1.25}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-emerald-matrix':
      return (
        <div className="[perspective:750px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#dcfce7"
            sideColors={['#4ade80', '#22c55e', '#16a34a', '#15803d', '#052e16']}
            layers={layers + 2}
            depthStep={depthStep}
            glowColor="#22c55e"
            animationStyle={{
              animation: `ae3dMatrixGreen ${effectiveDuration * 1.25}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-domino-fall':
      return (
        <div key={replaySeed} className="py-2 flex flex-wrap justify-center [perspective:650px]" style={baseStyle}>
          {chars.map((ch, i) => (
            <motion.span
              key={i}
              initial={{ rotateX: 88, opacity: 0 }}
              animate={isPaused ? { rotateX: 0, opacity: 1 } : { rotateX: [88, 0, 0, -88], opacity: [0, 1, 1, 0] }}
              transition={{
                duration: effectiveDuration * 1.4,
                delay: i * (0.06 / speed),
                repeat: isPaused ? 0 : Infinity,
                repeatDelay: 0.25 / speed,
                times: [0, 0.28, 0.8, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                transformOrigin: 'center bottom',
                textShadow:
                  '0 1px 0 #f8fafc, 0 2px 0 #cbd5e1, 0 3px 0 #64748b, 0 4px 0 #334155, 0 5px 0 #0f172a, 0 10px 18px rgba(0,0,0,0.85)',
              }}
              className="inline-block whitespace-pre"
            >
              {ch}
            </motion.span>
          ))}
        </div>
      );

    case '3d-ring-float-tilt':
      return (
        <div className="[perspective:750px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#e0f2fe"
            sideColors={['#93c5fd', '#60a5fa', '#3b82f6', '#1e40af', '#0f172a']}
            layers={layers + 2}
            depthStep={depthStep}
            glowColor="#60a5fa"
            animationStyle={{
              animation: `ae3dFigureEight ${effectiveDuration * 1.25}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-glitch-extrude':
      return (
        <div className="relative [perspective:720px]">
          <span
            aria-hidden
            className="absolute inset-0 pointer-events-none select-none uppercase whitespace-nowrap opacity-70"
            style={{
              ...baseStyle,
              letterSpacing: '0.06em',
              color: '#22d3ee',
              transform: 'translate3d(-3px, 1px, -8px)',
              animation: `ae3dGlitchJitter ${effectiveDuration * 1.1}s steps(3, end) infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#ffffff"
            sideColors={['#ff2244', '#e11d48', '#be123c', '#881337', '#450a0a']}
            layers={layers + 1}
            depthStep={depthStep}
            glowColor="#ff2244"
            animationStyle={{
              animation: `ae3dGlitchJitter ${effectiveDuration * 1.1}s steps(3, end) infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-zoom-spin-reveal':
      return (
        <div key={replaySeed} className="[perspective:700px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#fef9c3"
            sideColors={['#f87171', '#ef4444', '#dc2626', '#991b1b', '#450a0a']}
            layers={layers + 2}
            depthStep={depthStep}
            glowColor="#facc15"
            animationStyle={{
              animation: `ae3dBarrelSpin ${effectiveDuration * 1.5}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-chrome-liquid-flip':
      return (
        <div className="[perspective:750px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#f8fafc"
            sideColors={['#e2e8f0', '#94a3b8', '#64748b', '#334155', '#0f172a']}
            layers={layers + 3}
            depthStep={depthStep}
            glowColor="#e2e8f0"
            animationStyle={{
              animation: `ae3dChromeLiquid ${effectiveDuration * 1.25}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case '3d-stacked-ribbon-spin':
      return (
        <div className="[perspective:750px]">
          <Solid3DText
            text={displayText}
            fontStyle={baseStyle}
            frontColor="#fef3c7"
            sideColors={['#fbbf24', '#f59e0b', '#e11d48', '#be123c', '#881337']}
            layers={layers + 3}
            depthStep={depthStep}
            glowColor="#f59e0b"
            animationStyle={{
              animation: `ae3dAmberOrbit ${effectiveDuration * 1.2}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    // ============ 2D TEXT ANIMATIONS (54) ============
    case 'slide-up-reveal':
      return (
        <div key={replaySeed} className="overflow-hidden py-2 flex flex-wrap justify-center" style={baseStyle}>
          {chars.map((ch, i) => (
            <motion.span
              key={i}
              initial={{ y: 42, opacity: 0 }}
              animate={isPaused ? { y: 0, opacity: 1 } : { y: [42, 0, 0, 42], opacity: [0, 1, 1, 0] }}
              transition={{
                duration: effectiveDuration * 1.45,
                delay: i * (0.04 / speed),
                repeat: isPaused ? 0 : Infinity,
                repeatDelay: 0.35 / speed,
                times: [0, 0.28, 0.82, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
              className="inline-block whitespace-pre"
            >
              {ch}
            </motion.span>
          ))}
        </div>
      );

    case 'word-fade-rise':
      return (
        <div key={replaySeed} className="overflow-hidden py-2 flex flex-wrap justify-center gap-x-[0.32em]" style={baseStyle}>
          {words.map((w, i) => (
            <motion.span
              key={i}
              initial={{ y: 30, opacity: 0 }}
              animate={isPaused ? { y: 0, opacity: 1 } : { y: [30, 0, 0, 30], opacity: [0, 1, 1, 0] }}
              transition={{
                duration: effectiveDuration * 1.35,
                delay: i * (0.2 / speed),
                repeat: isPaused ? 0 : Infinity,
                repeatDelay: 0.35 / speed,
                times: [0, 0.3, 0.82, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
              className="inline-block"
            >
              {w}
            </motion.span>
          ))}
        </div>
      );

    case 'tracking-cinematic':
      return (
        <div
          key={replaySeed}
          className="text-center uppercase select-none"
          style={{
            ...baseStyle,
            animation: `aeTrackingSpread ${effectiveDuration * 1.4}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'typewriter-cursor':
      return (
        <div className="text-center whitespace-pre-wrap break-words" style={baseStyle}>
          <span>{displayText.slice(0, typedCount)}</span>
          <span
            className="inline-block w-[0.09em] h-[0.95em] ml-0.5 align-middle ae-cursor-blink"
            style={{ backgroundColor: '#ef4444', ...pauseStyle }}
          />
        </div>
      );

    case 'text-decode-scramble':
      return (
        <div className="text-center tracking-wide break-words" style={baseStyle}>
          {scrambledText}
        </div>
      );

    case 'mask-wipe-reveal':
      return (
        <div
          key={replaySeed}
          className="text-center select-none"
          style={{
            ...baseStyle,
            animation: `aeMaskWipe ${effectiveDuration * 1.5}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'blur-focus-pull':
      return (
        <div key={replaySeed} className="py-2 flex flex-wrap justify-center" style={baseStyle}>
          {chars.map((ch, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, scale: 1.25 }}
              animate={
                isPaused
                  ? { opacity: 1, scale: 1 }
                  : { opacity: [0, 1, 1, 0], scale: [1.25, 1, 1, 0.94] }
              }
              transition={{
                duration: effectiveDuration * 1.35,
                delay: i * (0.045 / speed),
                repeat: isPaused ? 0 : Infinity,
                repeatDelay: 0.3 / speed,
                times: [0, 0.32, 0.8, 1],
                ease: 'easeOut',
              }}
              style={{ textShadow: '0 0 14px rgba(255,255,255,0.4)' }}
              className="inline-block whitespace-pre"
            >
              {ch}
            </motion.span>
          ))}
        </div>
      );

    case 'whip-zoom-blur':
      return (
        <div
          key={replaySeed}
          className="text-center select-none"
          style={{
            ...baseStyle,
            animation: `aeWhipZoom ${effectiveDuration * 1.5}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'rgb-chromatic-glitch':
      return (
        <div className="relative inline-block text-center select-none" style={baseStyle}>
          <span
            aria-hidden
            className="absolute inset-0 pointer-events-none mix-blend-screen"
            style={{
              color: '#ff2244',
              animation: `aeRgbRed ${effectiveDuration * 1.1}s steps(2, end) infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
          <span
            aria-hidden
            className="absolute inset-0 pointer-events-none mix-blend-screen"
            style={{
              color: '#00e5ff',
              animation: `aeRgbBlue ${effectiveDuration * 1.1}s steps(2, end) infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
          <span className="relative z-10">{displayText}</span>
        </div>
      );

    case 'flicker-opacity-jitter':
      return (
        <div
          className="text-center select-none transition-opacity duration-75"
          style={{
            ...baseStyle,
            opacity: flickerOpacity,
            textShadow: `0 0 ${flickerOpacity > 0.7 ? '18px' : '4px'} #ffffff`,
          }}
        >
          {displayText}
        </div>
      );

    case 'slice-glitch-shift':
      return (
        <div className="relative inline-block text-center select-none" style={baseStyle}>
          <span className="opacity-95">{displayText}</span>
          <span
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              clipPath: 'inset(0 0 55% 0)',
              color: '#ff3b5c',
              animation: `aeSliceTop ${effectiveDuration * 1.3}s steps(2, end) infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
          <span
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              clipPath: 'inset(52% 0 0 0)',
              color: '#22d3ee',
              animation: `aeSliceBottom ${effectiveDuration * 1.3}s steps(2, end) infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
        </div>
      );

    case 'neon-glow-pulse':
      return (
        <div
          className="text-center select-none"
          style={{
            ...baseStyle,
            color: '#f8fafc',
            animation: `aeNeonPulse ${effectiveDuration}s ease-in-out infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'light-sweep-shine':
      return (
        <div
          className="text-center select-none bg-clip-text text-transparent"
          style={{
            ...baseStyle,
            color: 'transparent',
            backgroundImage: 'linear-gradient(110deg, #ffffff33 0%, #ffffffbb 36%, #ffffff 50%, #ffffffbb 64%, #ffffff33 100%)',
            backgroundSize: '220% 100%',
            WebkitBackgroundClip: 'text',
            animation: `aeLightSweep ${effectiveDuration * 1.25}s ease-in-out infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'elastic-bounce-pop':
      return (
        <motion.div
          key={replaySeed}
          initial={{ scale: 0, opacity: 0 }}
          animate={isPaused ? { scale: 1, opacity: 1 } : { scale: [0, 1.18, 0.92, 1.05, 1, 1, 0], opacity: [0, 1, 1, 1, 1, 1, 0] }}
          transition={{
            duration: effectiveDuration * 1.5,
            repeat: isPaused ? 0 : Infinity,
            times: [0, 0.16, 0.28, 0.4, 0.5, 0.85, 1],
            ease: 'easeOut',
          }}
          className="text-center select-none"
          style={baseStyle}
        >
          {displayText}
        </motion.div>
      );

    case 'wave-ripple-bounce':
      return (
        <div className="py-3 flex flex-wrap justify-center select-none" style={baseStyle}>
          {chars.map((ch, i) => (
            <span
              key={i}
              className="inline-block whitespace-pre"
              style={{
                animation: `aeWaveLetter ${effectiveDuration * 0.7}s ease-in-out ${i * (0.075 / speed)}s infinite`,
                ...pauseStyle,
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      );

    case 'rubber-squash-stretch':
      return (
        <div
          key={replaySeed}
          className="text-center select-none origin-center"
          style={{
            ...baseStyle,
            animation: `aeRubberSquash ${effectiveDuration * 1.55}s ease-in-out infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'split-half-reveal':
      return (
        <div key={replaySeed} className="relative inline-block select-none" style={baseStyle}>
          <span className="invisible">{displayText}</span>
          <span
            className="absolute inset-0"
            style={{
              clipPath: 'inset(0 0 50% 0)',
              animation: `aeSplitTop ${effectiveDuration * 1.45}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
          <span
            className="absolute inset-0"
            style={{
              clipPath: 'inset(50% 0 0 0)',
              animation: `aeSplitBottom ${effectiveDuration * 1.45}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
        </div>
      );

    case 'stroke-outline-fill':
      return (
        <div key={replaySeed} className="relative inline-block select-none" style={baseStyle}>
          <span
            style={{
              color: 'transparent',
              WebkitTextStroke: '1.8px #ef4444',
              textShadow: '0 0 12px rgba(239,68,68,0.45)',
            }}
          >
            {displayText}
          </span>
          <span
            className="absolute inset-0"
            style={{
              color: '#ffffff',
              animation: `aeStrokeFill ${effectiveDuration * 1.4}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
        </div>
      );

    case 'kinetic-skew-whip':
      return (
        <div
          key={replaySeed}
          className="text-center select-none"
          style={{
            ...baseStyle,
            animation: `aeSkewWhip ${effectiveDuration * 1.5}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'zoom-out-fade-echo':
      return (
        <div key={replaySeed} className="relative inline-block select-none" style={baseStyle}>
          {[0.18, 0.12, 0.06].map((d, idx) => (
            <span
              key={idx}
              aria-hidden
              className="absolute inset-0 pointer-events-none"
              style={{
                color: '#ef4444',
                animation: `aeEchoTrail ${effectiveDuration * 1.45}s cubic-bezier(0.16, 1, 0.3, 1) ${d / speed}s infinite`,
                ...pauseStyle,
              }}
            >
              {displayText}
            </span>
          ))}
          <span className="relative z-10">{displayText}</span>
        </div>
      );

    case 'split-letter-center':
      return (
        <div
          key={replaySeed}
          className="text-center select-none"
          style={{
            ...baseStyle,
            animation: `aeCenterExpand ${effectiveDuration * 1.45}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'chromatic-flash-pop':
      return (
        <div
          key={replaySeed}
          className="text-center select-none"
          style={{
            ...baseStyle,
            animation: `aeFlashPop ${effectiveDuration * 1.5}s ease-out infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'vertical-marquee-slot':
      return (
        <div key={replaySeed} className="overflow-hidden py-1 flex flex-wrap justify-center select-none" style={baseStyle}>
          {chars.map((ch, i) => (
            <motion.span
              key={i}
              initial={{ y: i % 2 === 0 ? 55 : -55, opacity: 0 }}
              animate={
                isPaused
                  ? { y: 0, opacity: 1 }
                  : { y: [i % 2 === 0 ? 55 : -55, 0, 0, i % 2 === 0 ? -55 : 55], opacity: [0, 1, 1, 0] }
              }
              transition={{
                duration: effectiveDuration * 1.4,
                delay: (i % 4) * (0.06 / speed),
                repeat: isPaused ? 0 : Infinity,
                repeatDelay: 0.25 / speed,
                times: [0, 0.3, 0.82, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
              className="inline-block whitespace-pre"
            >
              {ch}
            </motion.span>
          ))}
        </div>
      );

    case 'gradient-aurora-flow':
      return (
        <div
          className="text-center select-none bg-clip-text text-transparent"
          style={{
            ...baseStyle,
            color: 'transparent',
            backgroundImage: 'linear-gradient(90deg, #ef4444, #facc15, #22d3ee, #a855f7, #ec4899, #ef4444)',
            backgroundSize: '300% 100%',
            WebkitBackgroundClip: 'text',
            animation: `aeAuroraShift ${effectiveDuration * 1.8}s linear infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'stagger-drop-gravity':
      return (
        <div key={replaySeed} className="py-2 flex flex-wrap justify-center select-none" style={baseStyle}>
          {chars.map((ch, i) => (
            <motion.span
              key={i}
              initial={{ y: -56, opacity: 0 }}
              animate={
                isPaused
                  ? { y: 0, opacity: 1 }
                  : { y: [-56, 0, -14, 0, -5, 0, 0, -40], opacity: [0, 1, 1, 1, 1, 1, 1, 0] }
              }
              transition={{
                duration: effectiveDuration * 1.5,
                delay: i * (0.055 / speed),
                repeat: isPaused ? 0 : Infinity,
                repeatDelay: 0.2 / speed,
                times: [0, 0.24, 0.36, 0.46, 0.54, 0.62, 0.86, 1],
                ease: 'easeOut',
              }}
              className="inline-block whitespace-pre"
            >
              {ch}
            </motion.span>
          ))}
        </div>
      );

    case 'vhs-tracking-jitter':
      return (
        <div
          className="text-center select-none"
          style={{
            ...baseStyle,
            animation: `aeVhsWobble ${effectiveDuration * 0.9}s steps(3, end) infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'spotlight-focus-sweep':
      return (
        <div
          className="text-center select-none bg-clip-text text-transparent"
          style={{
            ...baseStyle,
            color: 'transparent',
            backgroundImage: 'radial-gradient(circle 68px at 50% 50%, #ffffff 0%, #ef4444 45%, #334155 75%, #1e293b 100%)',
            backgroundSize: '240% 140%',
            WebkitBackgroundClip: 'text',
            animation: `aeSpotlightBeam ${effectiveDuration * 1.4}s ease-in-out infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'hormozi-highlight-pop': {
      const segments = ['ANI', 'MA', 'TION'];
      return (
        <div className="flex items-center justify-center uppercase select-none" style={baseStyle}>
          {segments.map((seg, i) => {
            const active = i === hormoziIdx;
            return (
              <span
                key={i}
                className="inline-block transition-transform duration-150"
                style={{
                  color: active ? '#facc15' : '#ffffff',
                  transform: active ? 'scale(1.16) translateY(-2px)' : 'scale(1)',
                  textShadow: active
                    ? '-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 4px 12px rgba(250,204,21,0.55)'
                    : '-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 4px 8px rgba(0,0,0,0.8)',
                }}
              >
                {seg}
              </span>
            );
          })}
        </div>
      );
    }

    case 'marker-highlight-swipe':
      return (
        <div key={replaySeed} className="relative inline-block px-3 py-1 select-none" style={baseStyle}>
          <span
            aria-hidden
            className="absolute inset-0 rounded-md bg-red-600 origin-left"
            style={{
              animation: `aeMarkerSwipe ${effectiveDuration * 1.35}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          />
          <span
            className="relative z-10 inline-block"
            style={{
              animation: `aeMarkerText ${effectiveDuration * 1.35}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
        </div>
      );

    case 'caption-box-reveal':
      return (
        <div
          key={replaySeed}
          className="relative inline-flex items-center justify-center px-4 py-1.5 rounded-xl overflow-hidden select-none"
          style={baseStyle}
        >
          <span
            aria-hidden
            className="absolute inset-0 rounded-xl bg-slate-900 border border-red-500/70 origin-center"
            style={{
              animation: `aeCaptionBox ${effectiveDuration * 1.35}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          />
          <span
            className="relative z-10 inline-block"
            style={{
              animation: `aeCaptionText ${effectiveDuration * 1.35}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
        </div>
      );

    case 'apple-keynote-fade':
      return (
        <div
          key={replaySeed}
          className="text-center select-none"
          style={{
            ...baseStyle,
            animation: `aeAppleFade ${effectiveDuration * 1.3}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'mrbeast-punch-outline':
      return (
        <div
          key={replaySeed}
          className="text-center select-none"
          style={{
            ...baseStyle,
            color: '#facc15',
            textShadow:
              '-2.5px -2.5px 0 #000, 2.5px -2.5px 0 #000, -2.5px 2.5px 0 #000, 2.5px 2.5px 0 #000, 0 6px 0 #000',
            animation: `aeCreatorPop ${effectiveDuration * 1.45}s cubic-bezier(0.22, 1, 0.36, 1) infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'lyric-beat-sync':
      return (
        <div
          className="text-center select-none"
          style={{
            ...baseStyle,
            textShadow: '0 0 18px rgba(239,68,68,0.55)',
            animation: `aeLyricBeat ${effectiveDuration * 1.0}s ease-out infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'lower-third-bar':
      return (
        <div key={replaySeed} className="inline-flex items-center gap-2.5 select-none">
          <span
            aria-hidden
            className="w-1.5 h-10 sm:h-12 rounded-full bg-red-500 origin-center shrink-0"
            style={{
              boxShadow: '0 0 12px rgba(239,68,68,0.75)',
              animation: `aeLowerThirdBar ${effectiveDuration * 1.35}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          />
          <div className="overflow-hidden">
            <div
              style={{
                ...baseStyle,
                animation: `aeLowerThirdText ${effectiveDuration * 1.35}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
                ...pauseStyle,
              }}
            >
              {displayText}
            </div>
          </div>
        </div>
      );

    case 'shutter-blind-reveal':
      return (
        <div key={replaySeed} className="flex flex-wrap justify-center select-none" style={baseStyle}>
          {chars.map((ch, i) => (
            <span
              key={i}
              className="inline-block whitespace-pre"
              style={{
                animation: `aeShutterSlats ${effectiveDuration * 1.45}s cubic-bezier(0.16, 1, 0.3, 1) ${(i % 3) * (0.06 / speed)}s infinite`,
                ...pauseStyle,
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      );

    case 'type-on-underline':
      return (
        <div key={replaySeed} className="inline-flex flex-col items-center select-none">
          <div className="overflow-hidden pb-1">
            <span
              className="inline-block"
              style={{
                ...baseStyle,
                animation: `aeUnderlineText ${effectiveDuration * 1.4}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
                ...pauseStyle,
              }}
            >
              {displayText}
            </span>
          </div>
          <span
            aria-hidden
            className="w-full h-1 rounded-full bg-red-500"
            style={{
              boxShadow: '0 0 10px rgba(239,68,68,0.65)',
              animation: `aeUnderlineDraw ${effectiveDuration * 1.4}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          />
        </div>
      );

    case 'rolling-number-ticker':
      return (
        <div
          className="inline-flex items-baseline gap-2 select-none"
          style={{ ...baseStyle, fontVariantNumeric: 'tabular-nums' }}
        >
          <span className="text-red-400">{counterVal}%</span>
          <span className="text-[0.42em] tracking-widest text-slate-300 opacity-85">
            {displayText}
          </span>
        </div>
      );

    case 'elastic-letter-spread':
      return (
        <div
          key={replaySeed}
          className="text-center select-none"
          style={{
            ...baseStyle,
            animation: `aeElasticSnap ${effectiveDuration * 1.4}s ease-out infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'curtain-center-reveal':
      return (
        <div
          key={replaySeed}
          className="text-center select-none"
          style={{
            ...baseStyle,
            animation: `aeCurtainOpen ${effectiveDuration * 1.45}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'liquid-wave-distort':
      return (
        <div className="py-2 flex flex-wrap justify-center select-none" style={baseStyle}>
          {chars.map((ch, i) => (
            <span
              key={i}
              className="inline-block whitespace-pre"
              style={{
                color: '#7dd3fc',
                textShadow: '0 0 12px rgba(56,189,248,0.55)',
                animation: `aeLiquidWave ${effectiveDuration * 0.72}s ease-in-out ${i * (0.085 / speed)}s infinite`,
                ...pauseStyle,
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      );

    case 'rgb-scanline-crt':
      return (
        <div className="relative inline-block select-none" style={baseStyle}>
          <span
            style={{
              color: '#4ade80',
              textShadow: '0 0 12px rgba(74,222,128,0.75), 0 0 24px rgba(34,197,94,0.4)',
              animation: `aeCrtFlicker ${effectiveDuration * 0.65}s steps(4, end) infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
          <span
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0.45) 2px, transparent 2px, transparent 4px)',
            }}
          />
        </div>
      );

    case 'star-wars-crawl':
      return (
        <div className="w-full h-24 overflow-hidden flex items-center justify-center">
          <div
            key={replaySeed}
            className="text-center select-none"
            style={{
              ...baseStyle,
              color: '#facc15',
              textShadow: '0 0 14px rgba(250,204,21,0.45)',
              animation: `aeStarWarsCrawl ${effectiveDuration * 1.1}s linear infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </div>
        </div>
      );

    case 'anime-impact-shake':
      return (
        <div
          key={replaySeed}
          className="text-center select-none"
          style={{
            ...baseStyle,
            textShadow: '-3px 0 0 rgba(239,68,68,0.8), 3px 0 0 rgba(255,255,255,0.4)',
            animation: `aeAnimeShake ${effectiveDuration * 1.5}s ease-out infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'smoke-drift-dissolve':
      return (
        <div key={replaySeed} className="py-2 flex flex-wrap justify-center select-none" style={baseStyle}>
          {chars.map((ch, i) => (
            <span
              key={i}
              className="inline-block whitespace-pre"
              style={{
                textShadow: '0 0 18px rgba(226,232,240,0.55)',
                animation: `aeSmokeDrift ${effectiveDuration * 1.25}s ease-in-out ${(i % 5) * (0.11 / speed)}s infinite`,
                ...pauseStyle,
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      );

    case 'gradient-chrome-horizon':
      return (
        <div
          className="text-center select-none bg-clip-text text-transparent"
          style={{
            ...baseStyle,
            color: 'transparent',
            backgroundImage:
              'linear-gradient(110deg, #22d3ee 0%, #e0f2fe 26%, #ffffff 42%, #f472b6 56%, #facc15 74%, #22d3ee 100%)',
            backgroundSize: '260% 100%',
            WebkitBackgroundClip: 'text',
            animation: `aeSynthChrome ${effectiveDuration * 1.55}s linear infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'handwriting-trim-draw':
      return (
        <div key={replaySeed} className="relative inline-block select-none" style={baseStyle}>
          <span
            style={{
              color: 'transparent',
              WebkitTextStroke: '1.6px #f8fafc',
              animation: `aeHandwriteDraw ${effectiveDuration * 1.4}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
          <span
            aria-hidden
            className="absolute inset-0 text-white"
            style={{
              animation: `aeHandwriteFill ${effectiveDuration * 1.4}s ease-in-out infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
        </div>
      );

    case 'stamp-ink-slam':
      return (
        <div
          key={replaySeed}
          className="px-3.5 py-1 rounded-md border-[3px] border-red-500 text-red-400 select-none"
          style={{
            ...baseStyle,
            color: '#f87171',
            boxShadow: '0 0 18px rgba(239,68,68,0.35)',
            animation: `aeStampSlam ${effectiveDuration * 1.45}s cubic-bezier(0.22, 1, 0.36, 1) infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'mirror-reflection-reveal':
      return (
        <div key={replaySeed} className="flex flex-col items-center leading-none select-none" style={baseStyle}>
          <span
            className="inline-block"
            style={{
              animation: `aeMirrorRise ${effectiveDuration * 1.3}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
          <span
            aria-hidden
            className="inline-block origin-center -mt-1"
            style={{
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0) 20%, rgba(0,0,0,0.85) 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0) 20%, rgba(0,0,0,0.85) 100%)',
              animation: `aeMirrorRefl ${effectiveDuration * 1.3}s cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              ...pauseStyle,
            }}
          >
            {displayText}
          </span>
        </div>
      );

    case 'random-letter-shuffle': {
      const order = [4, 1, 7, 2, 0, 8, 5, 3, 6];
      return (
        <div key={replaySeed} className="flex flex-wrap justify-center select-none" style={baseStyle}>
          {chars.map((ch, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, scale: 0.65 }}
              animate={isPaused ? { opacity: 1, scale: 1 } : { opacity: [0, 1, 1, 0], scale: [0.65, 1, 1, 0.7] }}
              transition={{
                duration: effectiveDuration * 1.35,
                delay: (order[i % order.length] * 0.065) / speed,
                repeat: isPaused ? 0 : Infinity,
                repeatDelay: 0.25 / speed,
                times: [0, 0.25, 0.8, 1],
                ease: [0.16, 1, 0.3, 1],
              }}
              className="inline-block whitespace-pre"
            >
              {ch}
            </motion.span>
          ))}
        </div>
      );
    }

    case 'netflix-zoom-ribbon':
      return (
        <div
          key={replaySeed}
          className="text-center select-none"
          style={{
            ...baseStyle,
            color: '#e50914',
            textShadow: '0 0 22px rgba(229,9,20,0.65)',
            animation: `aeNetflixZoom ${effectiveDuration * 1.2}s ease-in-out infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'horizontal-ticker-marquee':
      return (
        <div className="w-full overflow-hidden py-1.5 border-y border-slate-800/80 select-none">
          <div
            className="flex whitespace-nowrap gap-6 w-max"
            style={{
              ...baseStyle,
              fontSize: 'clamp(16px, 2.3vw, 24px)',
              animation: `aeMarqueeLoop ${Math.max(1.8, effectiveDuration * 1.8)}s linear infinite`,
              ...pauseStyle,
            }}
          >
            <span>{displayText} • {displayText} •</span>
            <span aria-hidden>{displayText} • {displayText} •</span>
          </div>
        </div>
      );

    case 'split-flap-board':
      return (
        <div key={replaySeed} className="flex flex-wrap justify-center gap-0.5 select-none">
          {chars.map((ch, i) => (
            <span
              key={i}
              className="relative inline-flex items-center justify-center w-[0.95em] h-[1.2em] rounded bg-slate-900 border border-slate-700/80 overflow-hidden"
              style={{
                ...baseStyle,
                fontSize: 'clamp(16px, 2.3vw, 24px)',
                animation: `aeSplitFlap ${effectiveDuration * 1.35}s cubic-bezier(0.16, 1, 0.3, 1) ${i * (0.055 / speed)}s infinite`,
                ...pauseStyle,
              }}
            >
              <span>{ch}</span>
              <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-black/75" />
            </span>
          ))}
        </div>
      );

    case 'stop-motion-boil':
      return (
        <div
          className="text-center select-none"
          style={{
            ...baseStyle,
            color: '#f8f4ec',
            animation: `aePaperBoil ${Math.max(0.35, 0.6 / speed)}s steps(4, end) infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );

    case 'word-blur-stack':
      return (
        <div className="flex flex-wrap justify-center select-none" style={baseStyle}>
          {chars.map((ch, i) => (
            <span
              key={i}
              className="inline-block whitespace-pre"
              style={{
                textShadow: '0 0 14px rgba(255,255,255,0.4)',
                animation: `aeLensShimmer ${effectiveDuration * 0.9}s ease-in-out ${i * (0.11 / speed)}s infinite`,
                ...pauseStyle,
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      );

    case 'cinematic-slow-push':
    default:
      return (
        <div
          key={replaySeed}
          className="text-center uppercase select-none"
          style={{
            ...baseStyle,
            textShadow: '0 0 24px rgba(255,255,255,0.45)',
            animation: `aeCinematicPush ${effectiveDuration * 1.35}s linear infinite`,
            ...pauseStyle,
          }}
        >
          {displayText}
        </div>
      );
  }
});

interface AEAnimationCardProps {
  item: AEAnimationItem;
  is3D: boolean;
  fontFamily: string;
  fontSize: number;
  speed: number;
  replaySeed: number;
  globalPaused: boolean;
  onSelect: (item: AEAnimationItem) => void;
}

/**
 * Viewport-virtualized animation card using IntersectionObserver so only visible
 * cards animate on GPU/CPU — keeps scrolling locked at smooth 60 FPS.
 */
const AEAnimationCard: React.FC<AEAnimationCardProps> = React.memo(({
  item,
  is3D,
  fontFamily,
  fontSize,
  speed,
  replaySeed,
  globalPaused,
  onSelect,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin: '80px 0px', threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isCounter = item.category === 'Counters & Numbers';
  const isCardAnim = item.category === 'Cards & UI';
  const shouldPause = globalPaused || !inView;

  return (
    <div
      ref={cardRef}
      onClick={() => onSelect(item)}
      style={{ contain: 'layout style paint', contentVisibility: 'auto', containIntrinsicSize: is3D ? '320px' : '290px' }}
      className={`rounded-2xl border shadow-xl overflow-hidden flex flex-col justify-between group cursor-pointer transition-colors duration-200 ${
        is3D
          ? 'border-red-500/30 hover:border-red-500/70 bg-slate-950/95 hover:bg-slate-900/95'
          : isCounter
          ? 'border-emerald-500/30 hover:border-emerald-500/70 bg-slate-950/95 hover:bg-slate-900/95'
          : isCardAnim
          ? 'border-sky-500/30 hover:border-sky-500/70 bg-slate-950/95 hover:bg-slate-900/95'
          : 'border-slate-700/50 hover:border-red-500/50 bg-slate-950/95 hover:bg-slate-900/95'
      }`}
    >
      {/* Card Header */}
      <div className="p-3.5 pb-2.5 flex items-start justify-between gap-2 border-b border-slate-800/70">
        <div className="min-w-0">
          <h3 className={`text-sm font-bold text-white font-mono transition-colors truncate ${isCounter ? 'group-hover:text-emerald-400' : isCardAnim ? 'group-hover:text-sky-400' : 'group-hover:text-red-400'}`}>
            {item.name}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            {is3D ? (
              <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold bg-red-600/20 text-red-300 border border-red-500/35 inline-flex items-center gap-1">
                <Box className="w-2.5 h-2.5" />
                <span>3D Extruded</span>
              </span>
            ) : isCounter ? (
              <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold bg-emerald-600/20 text-emerald-300 border border-emerald-500/35">
                Counter
              </span>
            ) : isCardAnim ? (
              <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold bg-sky-600/20 text-sky-300 border border-sky-500/35 inline-flex items-center gap-1">
                <Layers className="w-2.5 h-2.5" />
                <span>Card UI</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-semibold bg-slate-900 text-slate-300 border border-slate-800">
                {item.category}
              </span>
            )}
            <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold border ${DIFFICULTY_STYLES[item.difficulty]}`}>
              {item.difficulty}
            </span>
          </div>
        </div>
        {item.expression && (
          <span
            className={`px-1.5 py-0.5 rounded-md text-[9px] font-mono font-bold border shrink-0 flex items-center gap-1 ${
              isCounter
                ? 'bg-emerald-600/15 text-emerald-300 border-emerald-500/35'
                : isCardAnim
                ? 'bg-sky-600/15 text-sky-300 border-sky-500/35'
                : 'bg-red-600/15 text-red-300 border-red-500/30'
            }`}
            title="Includes AE Expression"
          >
            <Code2 className="w-3 h-3" />
            <span>Expr</span>
          </span>
        )}
      </div>

      {/* Live Preview Canvas (Only animates when in viewport!) */}
      <div
        className={`px-4 py-7 flex items-center justify-center overflow-hidden relative ${
          is3D
            ? 'min-h-[168px] bg-[radial-gradient(ellipse_at_center,_rgba(239,68,68,0.16)_0%,_rgba(2,6,23,0.96)_76%)]'
            : isCounter
            ? 'min-h-[144px] bg-[radial-gradient(ellipse_at_center,_rgba(16,185,129,0.12)_0%,_rgba(2,6,23,0.96)_76%)]'
            : isCardAnim
            ? 'min-h-[160px] bg-[radial-gradient(ellipse_at_center,_rgba(14,165,233,0.13)_0%,_rgba(2,6,23,0.96)_76%)]'
            : 'min-h-[140px] bg-[radial-gradient(ellipse_at_center,_rgba(239,68,68,0.08)_0%,_rgba(2,6,23,0.92)_75%)]'
        }`}
      >
        <AETextPreview
          animation={item}
          fontFamily={fontFamily}
          fontSize={fontSize}
          speed={speed}
          isPaused={shouldPause}
          replaySeed={replaySeed}
        />
      </div>

      {/* Footer Description & CTA */}
      <div className="p-3.5 pt-3 border-t border-slate-800/70 space-y-2.5 bg-slate-950/60">
        <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500" />
              {item.durationSec}s
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Film className="w-3 h-3 text-slate-500" />
              {item.fps}fps
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(item);
            }}
            className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold flex items-center gap-1.5 transition-transform active:scale-95 shadow-md shadow-red-600/20 cursor-pointer"
          >
            <BookOpen className="w-3 h-3" />
            <span>How to Make</span>
          </button>
        </div>
      </div>
    </div>
  );
});

export const AEAnimationsPage: React.FC<AEAnimationsPageProps> = ({ fonts }) => {
  // Default locked font: Poppins Black
  const poppinsBlackFont = useMemo(
    () =>
      fonts.find((f) => f.name.toLowerCase() === 'poppins black') ||
      fonts.find((f) => /poppins.*black/i.test(f.name)) ||
      fonts.find((f) => /poppins/i.test(f.name)) ||
      fonts[0],
    [fonts]
  );

  const [loadedFontFamily, setLoadedFontFamily] = useState<string>('');
  const speed = 1;
  const [dimensionFilter, setDimensionFilter] = useState<'all' | '2d' | '3d' | 'counters' | 'cards'>('all');
  const [selectedCategory, setSelectedCategory] = useState<'All' | AEAnimationCategory>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [replaySeed, setReplaySeed] = useState<number>(1);
  const [activeTutorial, setActiveTutorial] = useState<AEAnimationItem | null>(null);
  const [modalPaused, setModalPaused] = useState<boolean>(false);
  const [modalReplaySeed, setModalReplaySeed] = useState<number>(1);
  const [copiedExpr, setCopiedExpr] = useState<boolean>(false);

  const previewSize = 30;

  useEffect(() => {
    if (!poppinsBlackFont) return;
    let cancelled = false;
    try {
      const fam = loadFontFace(poppinsBlackFont);
      setLoadedFontFamily(fam);
      loadFontFaceAsync(poppinsBlackFont).then((readyFam) => {
        if (!cancelled) {
          setLoadedFontFamily(readyFam);
          setReplaySeed((n) => n + 1);
          setModalReplaySeed((n) => n + 1);
        }
      });
    } catch {
      if (!cancelled) setLoadedFontFamily('');
    }
    return () => {
      cancelled = true;
    };
  }, [poppinsBlackFont]);

  // Lock body + html scroll & support Escape key while tutorial modal is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveTutorial(null);
    };

    if (activeTutorial) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
      setModalPaused(false);
      setCopiedExpr(false);
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeTutorial]);

  const animations2DCount = useMemo(
    () =>
      AE_ANIMATIONS.filter(
        (a) => a.category !== '3D & Flip' && a.category !== 'Counters & Numbers' && a.category !== 'Cards & UI'
      ).length,
    []
  );
  const animations3DCount = useMemo(
    () => AE_ANIMATIONS.filter((a) => a.category === '3D & Flip').length,
    []
  );
  const animationsCounterCount = useMemo(
    () => AE_ANIMATIONS.filter((a) => a.category === 'Counters & Numbers').length,
    []
  );
  const animationsCardsCount = useMemo(
    () => AE_ANIMATIONS.filter((a) => a.category === 'Cards & UI').length,
    []
  );

  const filteredAnimations = useMemo(() => {
    return AE_ANIMATIONS.filter((item) => {
      if (
        dimensionFilter === '2d' &&
        (item.category === '3D & Flip' || item.category === 'Counters & Numbers' || item.category === 'Cards & UI')
      ) {
        return false;
      }
      if (dimensionFilter === '3d' && item.category !== '3D & Flip') return false;
      if (dimensionFilter === 'counters' && item.category !== 'Counters & Numbers') return false;
      if (dimensionFilter === 'cards' && item.category !== 'Cards & UI') return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.tags.some((t) => t.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [dimensionFilter, selectedCategory, searchQuery]);

  const filtered2D = useMemo(
    () =>
      filteredAnimations.filter(
        (a) => a.category !== '3D & Flip' && a.category !== 'Counters & Numbers' && a.category !== 'Cards & UI'
      ),
    [filteredAnimations]
  );
  const filtered3D = useMemo(
    () => filteredAnimations.filter((a) => a.category === '3D & Flip'),
    [filteredAnimations]
  );
  const filteredCounters = useMemo(
    () => filteredAnimations.filter((a) => a.category === 'Counters & Numbers'),
    [filteredAnimations]
  );
  const filteredCards = useMemo(
    () => filteredAnimations.filter((a) => a.category === 'Cards & UI'),
    [filteredAnimations]
  );

  const categoryOptions: DropdownOption[] = useMemo(
    () =>
      AE_ANIMATION_CATEGORIES.map((cat) => {
        const count =
          cat === 'All'
            ? AE_ANIMATIONS.length
            : AE_ANIMATIONS.filter((a) => a.category === cat).length;
        return {
          value: cat,
          label: cat === 'All' ? 'All Categories' : cat === '3D & Flip' ? '3D & Flip (Solid 3D)' : cat,
          sublabel: `${count} presets`,
        };
      }),
    []
  );

  const handleCopyExpression = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedExpr(true);
    setTimeout(() => setCopiedExpr(false), 2000);
  };

  const renderCard = (item: AEAnimationItem, is3D: boolean) => (
    <AEAnimationCard
      key={item.id}
      item={item}
      is3D={is3D}
      fontFamily={loadedFontFamily}
      fontSize={previewSize}
      speed={speed}
      replaySeed={replaySeed}
      globalPaused={Boolean(activeTutorial)}
      onSelect={setActiveTutorial}
    />
  );

  return (
    <div className="w-full px-4 sm:px-6 lg:px-[2cm] py-6 sm:py-8 space-y-6 relative z-10">
      {/* Page Hero Banner */}
      <div className="rounded-3xl p-5 sm:p-7 border border-slate-700/60 bg-slate-950/95 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/15 border border-red-500/30 text-red-300 text-[11px] font-mono font-bold">
              <Clapperboard className="w-3.5 h-3.5" />
              <span>AFTER EFFECTS TEXT ANIMATION LAB</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white">
              {AE_ANIMATIONS.length} Live 2D, 3D, Counter &amp; Card Animations
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Preview <strong className="text-white">{animations2DCount} 2D</strong>, <strong className="text-red-400">{animations3DCount} solid 3D</strong>, <strong className="text-emerald-400">{animationsCounterCount} counter</strong> &amp; <strong className="text-sky-400">{animationsCardsCount} UI card</strong> After Effects animations live. Click any card for exact AE settings, detailed English guides, and copyable expressions.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 shrink-0">
            <div className="px-3 py-2.5 rounded-2xl bg-slate-900/70 border border-slate-800 text-center">
              <div className="text-xl font-black font-mono text-white">{animations2DCount}</div>
              <div className="text-[10px] font-mono text-slate-400 uppercase">2D</div>
            </div>
            <div className="px-3 py-2.5 rounded-2xl bg-red-600/10 border border-red-500/30 text-center">
              <div className="text-xl font-black font-mono text-red-400">{animations3DCount}</div>
              <div className="text-[10px] font-mono text-red-300 uppercase">3D Solid</div>
            </div>
            <div className="px-3 py-2.5 rounded-2xl bg-emerald-600/10 border border-emerald-500/30 text-center">
              <div className="text-xl font-black font-mono text-emerald-400">{animationsCounterCount}</div>
              <div className="text-[10px] font-mono text-emerald-300 uppercase">Counters</div>
            </div>
            <div className="px-3 py-2.5 rounded-2xl bg-sky-600/10 border border-sky-500/30 text-center">
              <div className="text-xl font-black font-mono text-sky-400">{animationsCardsCount}</div>
              <div className="text-[10px] font-mono text-sky-300 uppercase">Cards</div>
            </div>
            <div className="px-3 py-2.5 rounded-2xl bg-slate-900/70 border border-slate-800 text-center col-span-2 sm:col-span-1">
              <div className="text-xl font-black font-mono text-amber-400">
                {AE_ANIMATIONS.filter((a) => a.expression).length}
              </div>
              <div className="text-[10px] font-mono text-slate-400 uppercase">Expr</div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Bar (Locked to "ANIMATION" & "Poppins Black" — No Edit Controls) */}
      <div className="rounded-2xl p-4 border border-slate-700/50 bg-slate-950/95 shadow-xl space-y-3.5 relative z-30">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Section Switcher: All / 2D / 3D / Counters / Cards */}
          <div className="grid grid-cols-5 gap-1 p-0.5 rounded-xl bg-slate-950/60 border border-slate-700/50 h-10 w-full md:w-[500px] shrink-0">
            <button
              type="button"
              onClick={() => {
                setDimensionFilter('all');
                setSelectedCategory('All');
              }}
              className={`rounded-lg text-[10px] sm:text-[11px] font-mono font-bold transition-all cursor-pointer ${
                dimensionFilter === 'all' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              All ({AE_ANIMATIONS.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setDimensionFilter('2d');
                if (
                  selectedCategory === '3D & Flip' ||
                  selectedCategory === 'Counters & Numbers' ||
                  selectedCategory === 'Cards & UI'
                ) {
                  setSelectedCategory('All');
                }
              }}
              className={`rounded-lg text-[10px] sm:text-[11px] font-mono font-bold transition-all cursor-pointer ${
                dimensionFilter === '2d' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              2D ({animations2DCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setDimensionFilter('3d');
                setSelectedCategory('All');
              }}
              className={`rounded-lg text-[10px] sm:text-[11px] font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                dimensionFilter === '3d' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Box className="w-3 h-3 hidden sm:inline" />
              <span>3D ({animations3DCount})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDimensionFilter('counters');
                setSelectedCategory('All');
              }}
              className={`rounded-lg text-[10px] sm:text-[11px] font-mono font-bold transition-all cursor-pointer flex items-center justify-center ${
                dimensionFilter === 'counters' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="hidden sm:inline">Counters&nbsp;</span>
              <span className="sm:hidden">Cnt&nbsp;</span>
              <span>({animationsCounterCount})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDimensionFilter('cards');
                setSelectedCategory('All');
              }}
              className={`rounded-lg text-[10px] sm:text-[11px] font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                dimensionFilter === 'cards' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3 h-3 hidden sm:inline" />
              <span>Cards ({animationsCardsCount})</span>
            </button>
          </div>

          {/* Category Dropdown & Search */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 flex-1 md:justify-end">
            <CustomDropdown
              options={categoryOptions}
              value={selectedCategory}
              onChange={(val) => {
                const cat = val as 'All' | AEAnimationCategory;
                setSelectedCategory(cat);
                if (cat === '3D & Flip') setDimensionFilter('3d');
                else if (cat === 'Counters & Numbers') setDimensionFilter('counters');
                else if (cat === 'Cards & UI') setDimensionFilter('cards');
                else if (cat !== 'All') setDimensionFilter('2d');
                else setDimensionFilter('all');
              }}
              labelPrefix="Category:"
              className="w-full sm:w-64 shrink-0"
              searchable={false}
              itemLabel="categories"
            />

            <div className="relative flex-1 min-w-[160px] sm:max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search animation..."
                className="w-full h-10 pl-8 pr-7 rounded-xl bg-slate-950/60 border border-slate-700/60 focus:border-red-500/70 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Animations Live Sections (Solid 3D & 2D) */}
      {filteredAnimations.length > 0 ? (
        <div className="space-y-10">
          {/* Dedicated 3D Extruded Text Animations Section */}
          {filtered3D.length > 0 && (
            <section id="ae-3d-section" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-red-500/30">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-red-600/20 border border-red-500/40 text-red-400 flex items-center justify-center shadow-md shadow-red-600/15">
                    <Box className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white font-mono flex items-center gap-2">
                      <span>3D Text Animations</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-600/20 text-red-300 border border-red-500/30">
                        {filtered3D.length}
                      </span>
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Solid multi-layer 3D extruded text — Cinema 4D, Element 3D, Camera Orbit &amp; Metallic Bevel presets
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filtered3D.map((item) => renderCard(item, true))}
              </div>
            </section>
          )}

          {/* 2D Text Animations Section */}
          {filtered2D.length > 0 && (
            <section id="ae-2d-section" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-700 text-red-400 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white font-mono flex items-center gap-2">
                      <span>2D Text Animations</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-900 text-slate-300 border border-slate-700">
                        {filtered2D.length}
                      </span>
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Kinetic, Typewriter, Glitch RGB, VHS, Glow Neon, Bounce, Echo &amp; Cinematic presets
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filtered2D.map((item) => renderCard(item, false))}
              </div>
            </section>
          )}

          {/* Dedicated Counters & Numbers Animations Section */}
          {filteredCounters.length > 0 && (
            <section id="ae-counters-section" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-emerald-500/30">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-md shadow-emerald-600/15 font-mono font-black text-xs">
                    01
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white font-mono flex items-center gap-2">
                      <span>Counters &amp; Numbers Animations</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-600/20 text-emerald-300 border border-emerald-500/30">
                        {filteredCounters.length}
                      </span>
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Every type of After Effects counter — Comma, USD, INR ₹, K/M/B, Stopwatch, Countdown, Timecode, Odometer &amp; Progress Bar (All with AE Expressions)
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredCounters.map((item) => renderCard(item, false))}
              </div>
            </section>
          )}

          {/* Dedicated Cards & UI Animations Section */}
          {filteredCards.length > 0 && (
            <section id="ae-cards-section" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sky-500/30">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-sky-600/20 border border-sky-500/40 text-sky-400 flex items-center justify-center shadow-md shadow-sky-600/15">
                    <Layers className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white font-mono flex items-center gap-2">
                      <span>Card &amp; UI Animations</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-600/20 text-sky-300 border border-sky-500/30">
                        {filteredCards.length}
                      </span>
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      All types of After Effects card animations — Slide Up, 3D Flip, Deck Fan, Carousel, Glassmorphism, Bento Grid, Neon Border Trace, Accordion, Toast, Pricing &amp; Charts
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredCards.map((item) => renderCard(item, false))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="text-center py-16 rounded-3xl bg-slate-900/50 border border-slate-800">
          <Sparkles className="w-8 h-8 text-red-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">No animations matched</h3>
          <p className="text-xs text-slate-400 mb-4">Try clearing your search or choosing another category.</p>
          <button
            type="button"
            onClick={() => {
              setDimensionFilter('all');
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Detailed "How to Make in After Effects" Modal — Portal to document.body */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeTutorial && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveTutorial(null)}
                className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-slate-950/95"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 14 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-4xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl border border-slate-700/70 bg-slate-950 shadow-2xl relative"
                >
                  {/* Modal Top Bar */}
                  <div className="sticky top-0 z-20 p-4 sm:p-5 border-b border-slate-800 bg-slate-950 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg sm:text-xl font-black text-white font-mono">
                          {activeTutorial.name}
                        </h2>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${DIFFICULTY_STYLES[activeTutorial.difficulty]}`}>
                          {activeTutorial.difficulty}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-900 text-slate-300 border border-slate-800">
                          {activeTutorial.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{activeTutorial.description}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTutorial(null)}
                      className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-red-500/40 shrink-0 cursor-pointer"
                      aria-label="Close Tutorial"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-4 sm:p-6 space-y-6">
                    {/* Large Live Player */}
                    <div className="rounded-2xl border border-slate-800 overflow-hidden bg-[radial-gradient(ellipse_at_center,_rgba(239,68,68,0.14)_0%,_rgba(2,6,23,0.98)_75%)]">
                      <div className="min-h-[190px] sm:min-h-[230px] px-5 py-10 flex items-center justify-center overflow-hidden">
                        <AETextPreview
                          animation={activeTutorial}
                          fontFamily={loadedFontFamily}
                          fontSize={previewSize}
                          speed={speed}
                          isPaused={modalPaused}
                          replaySeed={modalReplaySeed}
                          large
                        />
                      </div>
                      <div className="px-4 py-2.5 border-t border-slate-800/80 bg-slate-950/70 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setModalPaused((p) => !p)}
                            className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white flex items-center gap-1.5 cursor-pointer"
                          >
                            {modalPaused ? <Play className="w-3 h-3 text-emerald-400" /> : <Pause className="w-3 h-3 text-amber-400" />}
                            <span>{modalPaused ? 'Play' : 'Pause'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setModalPaused(false);
                              setModalReplaySeed((n) => n + 1);
                            }}
                            className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white flex items-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Replay</span>
                          </button>
                        </div>
                        <div className="flex items-center gap-3 text-slate-400">
                          {activeTutorial.category === 'Cards & UI' ? (
                            <span>Build: <strong className="text-sky-300">AE Shape &amp; UI Card</strong></span>
                          ) : (
                            <span>Font: <strong className="text-white">Poppins Black</strong></span>
                          )}
                          <span>Speed: <strong className="text-red-400">{speed}x</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Exact AE Settings Table */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-white font-mono">
                        <Sliders className="w-4 h-4 text-red-400" />
                        <span>After Effects Settings</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {activeTutorial.settings.map((s) => (
                          <div
                            key={s.label}
                            className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-3"
                          >
                            <span className="text-[11px] font-mono text-slate-400">{s.label}</span>
                            <span className="text-xs font-mono font-bold text-white text-right">{s.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Step-by-Step Guide */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-white font-mono">
                        <BookOpen className="w-4 h-4 text-red-400" />
                        <span>Step-by-Step: After Effects me kaise banaye</span>
                      </div>
                      <ol className="space-y-2.5">
                        {activeTutorial.steps.map((step, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs sm:text-sm text-slate-200 leading-relaxed"
                          >
                            <span className="w-6 h-6 rounded-lg bg-red-600/20 border border-red-500/40 text-red-300 font-mono font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                              {i + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* Copyable Expression Block */}
                    {activeTutorial.expression && (
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-sm font-bold text-white font-mono">
                            <Zap className="w-4 h-4 text-amber-400" />
                            <span>AE Expression</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-400 font-normal">
                              Apply to: {activeTutorial.expression.target}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyExpression(activeTutorial.expression!.code)}
                            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-white flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedExpr ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-red-400" />
                                <span>Copy Expression</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                          <code>{activeTutorial.expression.code}</code>
                        </pre>
                      </div>
                    )}

                    {/* Pro Tip */}
                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <div className="text-xs font-mono font-bold text-amber-300 uppercase">Editor Pro Tip</div>
                        <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">{activeTutorial.proTip}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};
