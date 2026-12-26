import React, { useEffect, useState } from 'react';

interface CardPreviewProps {
  id: string;
  speed: number;
  isPaused: boolean;
  replaySeed: number;
  durationSec: number;
}

const SHOWCASE_CARDS = [
  { label: '01', title: 'R8', bg: 'from-slate-600 via-slate-800 to-slate-950', accent: 'border-slate-400/60' },
  { label: '02', title: 'M4', bg: 'from-blue-600 via-blue-900 to-slate-950', accent: 'border-blue-400/70' },
  { label: '03', title: '488', bg: 'from-red-600 via-red-800 to-slate-950', accent: 'border-sky-300' },
  { label: '04', title: 'EVO', bg: 'from-amber-500 via-orange-700 to-slate-950', accent: 'border-amber-300/75' },
  { label: '05', title: 'GT3', bg: 'from-zinc-400 via-zinc-700 to-slate-950', accent: 'border-zinc-300/60' },
];

/**
 * Interactive 5-slot cycling showcase carousel matching both Screenshot 1
 * (flat depth-scale + reflection) and Screenshot 2 (3D angled ring coverflow).
 */
const ScrollCarouselDemo: React.FC<{ mode: 'flat5' | 'ring3d' | 'arc'; isPaused: boolean; speed: number }> = React.memo(({
  mode,
  isPaused,
  speed,
}) => {
  const [activeIdx, setActiveIdx] = useState(2);

  useEffect(() => {
    if (isPaused) return;
    const stepMs = Math.max(700, 1250 / speed);
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SHOWCASE_CARDS.length);
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [isPaused, speed]);

  const count = SHOWCASE_CARDS.length;

  return (
    <div className="relative w-full h-[126px] flex items-center justify-center overflow-hidden select-none [perspective:650px]">
      {SHOWCASE_CARDS.map((card, i) => {
        // Compute circular slot offset in range [-2, -1, 0, +1, +2]
        let offset = i - activeIdx;
        if (offset > Math.floor(count / 2)) offset -= count;
        if (offset < -Math.floor(count / 2)) offset += count;
        const abs = Math.abs(offset);
        const isCenter = offset === 0;

        let transform = '';
        let opacity = 1;
        let zIndex = 10 - abs;

        if (mode === 'flat5') {
          const xMap = [0, 56, 98];
          const sMap = [1, 0.74, 0.48];
          const oMap = [1, 0.85, 0.55];
          const tx = Math.sign(offset) * xMap[Math.min(abs, 2)];
          transform = `translate3d(${tx}px, 0, 0) scale(${sMap[Math.min(abs, 2)]})`;
          opacity = oMap[Math.min(abs, 2)];
        } else if (mode === 'ring3d') {
          const xMap = [0, 58, 92];
          const rotMap = [0, -52, -70];
          const zMap = [28, -24, -72];
          const sMap = [1, 0.86, 0.68];
          const tx = Math.sign(offset) * xMap[Math.min(abs, 2)];
          const ry = Math.sign(offset) * rotMap[Math.min(abs, 2)];
          const tz = zMap[Math.min(abs, 2)];
          transform = `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${sMap[Math.min(abs, 2)]})`;
          opacity = abs === 2 ? 0.58 : abs === 1 ? 0.88 : 1;
        } else {
          const xMap = [0, 54, 98];
          const yMap = [0, 10, 26];
          const rMap = [0, 11, 22];
          const sMap = [1, 0.82, 0.62];
          const tx = Math.sign(offset) * xMap[Math.min(abs, 2)];
          const ty = yMap[Math.min(abs, 2)];
          const rz = Math.sign(offset) * rMap[Math.min(abs, 2)];
          transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${rz}deg) scale(${sMap[Math.min(abs, 2)]})`;
          opacity = abs === 2 ? 0.55 : abs === 1 ? 0.85 : 1;
        }

        return (
          <div
            key={card.label}
            className="absolute flex flex-col items-center transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ transform, opacity, zIndex }}
          >
            <div
              className={`w-[58px] h-[78px] rounded-xl bg-gradient-to-b ${card.bg} border ${
                isCenter ? 'border-sky-300 shadow-[0_0_18px_rgba(56,189,248,0.45)]' : card.accent
              } p-1.5 flex flex-col justify-between shadow-xl`}
            >
              <span className="text-[7px] font-mono font-bold text-white/80">{card.label}</span>
              <div className="text-center">
                <div className="text-sm font-black font-mono text-white leading-none">{card.title}</div>
                {mode === 'ring3d' && isCenter && (
                  <div className="text-[6px] font-mono text-sky-200 mt-0.5 tracking-widest">CAROUSEL</div>
                )}
              </div>
              <div className="h-0.5 w-full rounded-full bg-white/35" />
            </div>

            {mode === 'flat5' && isCenter && (
              <div
                aria-hidden
                className={`w-[58px] h-5 mt-1 rounded-t-xl bg-gradient-to-b ${card.bg} opacity-25 scale-y-[-1] pointer-events-none`}
                style={{
                  maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0) 20%, rgba(0,0,0,0.9) 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0) 20%, rgba(0,0,0,0.9) 100%)',
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
});

/**
 * Renders authentic After Effects-style motion-graphic UI card mockups for all
 * 20 Card & UI presets. Uses GPU-only transform/opacity keyframes and respects
 * viewport culling (isPaused) for locked 60 FPS scrolling.
 */
export const CardPreview: React.FC<CardPreviewProps> = React.memo(({
  id,
  speed,
  isPaused,
  replaySeed,
  durationSec,
}) => {
  const dur = Math.max(0.9, durationSec / speed);
  const pause: React.CSSProperties = isPaused ? { animationPlayState: 'paused' } : {};

  switch (id) {
    case 'card-slide-up-reveal':
      return (
        <div
          key={replaySeed}
          className="w-52 rounded-2xl border border-sky-500/40 bg-slate-900 p-3.5 shadow-[0_14px_30px_rgba(0,0,0,0.65)] space-y-2.5 select-none"
          style={{ animation: `aeCardSlideUp ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
        >
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-300 text-xs font-black flex items-center justify-center shrink-0">
              ✦
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-white leading-tight">Motion Pack v2</div>
              <div className="text-[9px] font-mono text-slate-400">After Effects UI</div>
            </div>
          </div>
          <p className="text-[9px] text-slate-300 leading-snug">
            Clean rounded shape layer with staggered text reveal.
          </p>
          <div className="inline-flex items-center px-2.5 py-1 rounded-md bg-sky-500 text-white text-[9px] font-bold">
            Get Started →
          </div>
        </div>
      );

    case 'card-3d-flip-front-back':
      return (
        <div className="[perspective:650px] select-none">
          <div
            className="relative w-48 h-28 [transform-style:preserve-3d]"
            style={{ animation: `aeCardFlip3D ${dur * 1.5}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            {/* Front Face */}
            <div className="absolute inset-0 rounded-2xl border border-sky-400/50 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-3.5 flex flex-col justify-between [backface-visibility:hidden] shadow-2xl">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-mono font-bold text-sky-300 tracking-widest">CARD FRONT</span>
                <span className="w-5 h-3.5 rounded bg-gradient-to-r from-amber-300 to-amber-500 opacity-90" />
              </div>
              <div>
                <div className="text-xs font-black font-mono text-white tracking-wider">4532 •••• 8910</div>
                <div className="text-[8px] font-mono text-slate-400 mt-0.5">EXP 09/28 • VIP</div>
              </div>
            </div>
            {/* Back Face */}
            <div className="absolute inset-0 rounded-2xl border border-red-400/55 bg-gradient-to-br from-red-950 via-slate-950 to-slate-950 py-3 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] shadow-2xl overflow-hidden">
              <div className="w-full h-5 bg-black/80" />
              <div className="px-3.5 flex items-center justify-between gap-2">
                <div className="flex-1 h-4 rounded bg-slate-200/90 flex items-center justify-end pr-2 text-[9px] font-mono font-black text-slate-900">
                  842
                </div>
                <span className="text-[8px] font-mono font-bold text-red-300">CVV</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'card-fan-deck-spread':
      return (
        <div className="relative w-40 h-28 flex items-center justify-center select-none">
          <div
            className="absolute w-16 h-24 rounded-xl border border-sky-400/45 bg-gradient-to-b from-sky-950 to-slate-950 p-2 flex flex-col justify-between shadow-xl origin-bottom"
            style={{ animation: `aeCardFanLeft ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            <span className="text-[9px] font-mono font-black text-sky-300">K♦</span>
            <span className="text-[7px] font-mono text-sky-200/70">AE 2D</span>
          </div>
          <div
            className="absolute w-16 h-24 rounded-xl border border-amber-400/45 bg-gradient-to-b from-amber-950 to-slate-950 p-2 flex flex-col justify-between shadow-xl origin-bottom"
            style={{ animation: `aeCardFanRight ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            <span className="text-[9px] font-mono font-black text-amber-300">Q♣</span>
            <span className="text-[7px] font-mono text-amber-200/70">AE 3D</span>
          </div>
          <div className="relative z-10 w-16 h-24 rounded-xl border border-red-400/70 bg-gradient-to-b from-slate-800 to-slate-950 p-2 flex flex-col justify-between shadow-2xl">
            <span className="text-[10px] font-mono font-black text-red-400">A♠</span>
            <span className="text-center text-lg text-white leading-none">♠</span>
            <span className="text-[7px] font-mono text-slate-300 text-right">DECK</span>
          </div>
        </div>
      );

    case 'card-carousel-slider':
      return (
        <div className="w-full overflow-hidden flex items-center justify-center py-1 select-none">
          <div
            className="flex items-center gap-2.5"
            style={{ animation: `aeCardCarouselTrack ${dur * 1.6}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            {[
              { n: '01', label: 'Intro' },
              { n: '02', label: 'Focus' },
              { n: '03', label: 'Outro' },
            ].map((item, idx) => (
              <div
                key={item.n}
                className={`w-20 h-24 rounded-xl border p-2.5 flex flex-col justify-between shrink-0 ${
                  idx === 1
                    ? 'border-sky-400/80 bg-slate-800 scale-105 shadow-[0_10px_25px_rgba(14,165,233,0.28)]'
                    : 'border-slate-700/80 bg-slate-900/80 opacity-60'
                }`}
              >
                <span className="text-[9px] font-mono font-bold text-sky-300">{item.n}</span>
                <div>
                  <div className="text-[10px] font-bold text-white leading-tight">{item.label}</div>
                  <div className="text-[8px] font-mono text-slate-400">Scene</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'card-glassmorphism-hover':
      return (
        <div className="relative w-52 h-28 rounded-2xl flex items-center justify-center select-none">
          <span className="absolute -left-2 -top-1 w-16 h-16 rounded-full bg-sky-500/45 blur-md pointer-events-none" />
          <span className="absolute -right-2 -bottom-1 w-16 h-16 rounded-full bg-fuchsia-500/40 blur-md pointer-events-none" />
          <div className="relative w-full h-full rounded-2xl border border-white/25 bg-white/10 overflow-hidden p-3.5 flex flex-col justify-between shadow-2xl">
            <span
              aria-hidden
              className="absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none"
              style={{ animation: `aeCardSheen ${dur * 1.15}s ease-in-out infinite`, ...pause }}
            />
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-mono font-bold text-white/95 tracking-widest">FROSTED UI</span>
              <span className="w-2 h-2 rounded-full bg-sky-300" />
            </div>
            <div>
              <div className="text-xs font-black text-white">Glass Card</div>
              <div className="text-[9px] text-white/70 font-mono">Blur 35px + Sheen</div>
            </div>
          </div>
        </div>
      );

    case 'card-pop-scale-bounce':
      return (
        <div
          key={replaySeed}
          className="w-48 rounded-2xl border border-amber-400/55 bg-slate-900 p-3.5 shadow-[0_14px_30px_rgba(0,0,0,0.65)] flex items-center gap-3 select-none"
          style={{ animation: `aeCardBouncePop ${dur * 1.2}s ease-out infinite`, ...pause }}
        >
          <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/55 flex items-center justify-center text-amber-300 font-black text-sm shrink-0">
            ★
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-white leading-tight">Achievement!</div>
            <div className="text-[9px] font-mono text-amber-300">Spring Bounce</div>
          </div>
        </div>
      );

    case 'card-parallax-tilt-3d':
      return (
        <div className="[perspective:650px] select-none">
          <div
            className="relative w-48 h-28 rounded-2xl border border-sky-400/50 bg-gradient-to-br from-slate-800 to-slate-950 p-3.5 [transform-style:preserve-3d] shadow-2xl flex flex-col justify-between"
            style={{ animation: `aeCardParallaxTilt ${dur * 1.2}s ease-in-out infinite`, ...pause }}
          >
            <span className="text-[9px] font-mono font-bold text-sky-300" style={{ transform: 'translateZ(16px)' }}>
              Z-DEPTH LAYER
            </span>
            <div style={{ transform: 'translateZ(26px)' }}>
              <div className="text-sm font-black font-mono text-white leading-none">PARALLAX 3D</div>
              <div className="text-[8px] font-mono text-slate-400 mt-1">Tilt + Floating Badge</div>
            </div>
            <span
              className="absolute -top-2.5 -right-2 px-2 py-0.5 rounded-full bg-red-600 text-white text-[8px] font-mono font-bold shadow-lg"
              style={{ transform: 'translateZ(38px)' }}
            >
              LIVE 3D
            </span>
          </div>
        </div>
      );

    case 'card-stack-shuffle':
      return (
        <div className="relative w-44 h-28 flex items-center justify-center select-none">
          <div className="absolute w-40 h-24 rounded-2xl border border-slate-700 bg-slate-900 -translate-y-3 scale-[0.86] opacity-50" />
          <div className="absolute w-40 h-24 rounded-2xl border border-slate-600 bg-slate-800 -translate-y-1.5 scale-[0.93] opacity-75" />
          <div
            className="relative w-40 h-24 rounded-2xl border border-sky-400/65 bg-gradient-to-br from-slate-800 to-slate-950 p-3 flex flex-col justify-between shadow-2xl"
            style={{ animation: `aeCardStackSwipe ${dur * 1.15}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-mono font-bold text-sky-300">STEP 01</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-white leading-tight">Deck Shuffle</div>
              <div className="text-[8px] font-mono text-slate-400">Swipe → Back</div>
            </div>
          </div>
        </div>
      );

    case 'card-expand-modal':
      return (
        <div
          className="relative border border-sky-400/60 bg-slate-900 shadow-2xl overflow-hidden flex items-center justify-center select-none"
          style={{ animation: `aeCardMorphExpand ${dur * 1.35}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
        >
          <span
            className="text-[10px] font-mono font-bold text-sky-300 uppercase whitespace-nowrap"
            style={{ animation: `aeCardMorphPill ${dur * 1.35}s ease-in-out infinite`, ...pause }}
          >
            + Open Card
          </span>
          <div
            className="absolute inset-0 p-3 flex flex-col justify-between"
            style={{ animation: `aeCardMorphInner ${dur * 1.35}s ease-in-out infinite`, ...pause }}
          >
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-white">Modal View</span>
              <span className="w-2 h-2 rounded-full bg-sky-400" />
            </div>
            <div className="text-[8px] text-slate-300 leading-tight">
              Size morphs smoothly without stretching corners.
            </div>
            <div className="inline-flex w-fit px-2 py-0.5 rounded bg-sky-500 text-[8px] font-bold text-white">
              Confirm
            </div>
          </div>
        </div>
      );

    case 'card-wipe-curtain-reveal':
      return (
        <div
          key={replaySeed}
          className="w-52 h-28 rounded-2xl border border-rose-400/55 bg-slate-900 p-3.5 flex flex-col justify-between shadow-2xl select-none"
          style={{ animation: `aeCardWipeCurtain ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono font-bold text-rose-400 tracking-wider">EDITORIAL</span>
            <span className="text-[8px] font-mono text-slate-400">MATTE</span>
          </div>
          <div>
            <div className="text-xs font-black text-white">Center Split Reveal</div>
            <div className="text-[9px] text-slate-400 mt-0.5">Alpha Matte + Edge Lines</div>
          </div>
        </div>
      );

    case 'card-stagger-grid-wave':
      return (
        <div className="grid grid-cols-3 gap-1.5 w-52 h-28 select-none">
          <div
            className="row-span-2 rounded-xl border border-sky-400/50 bg-sky-500/15 p-2 flex flex-col justify-between"
            style={{ animation: `aeCardBentoTile ${dur * 1.2}s ease-out 0s infinite`, ...pause }}
          >
            <span className="text-[8px] font-mono font-bold text-sky-300">MAIN</span>
            <span className="text-[11px] font-black text-white">24k</span>
          </div>
          <div
            className="col-span-2 rounded-xl border border-slate-600 bg-slate-800 px-2.5 flex items-center justify-between"
            style={{ animation: `aeCardBentoTile ${dur * 1.2}s ease-out ${0.1 / speed}s infinite`, ...pause }}
          >
            <span className="text-[9px] font-bold text-white">Analytics</span>
            <span className="text-[9px] font-mono text-emerald-400">+18%</span>
          </div>
          <div
            className="rounded-xl border border-red-400/50 bg-red-500/15 flex items-center justify-center text-[9px] font-mono font-bold text-red-300"
            style={{ animation: `aeCardBentoTile ${dur * 1.2}s ease-out ${0.2 / speed}s infinite`, ...pause }}
          >
            LIVE
          </div>
          <div
            className="rounded-xl border border-emerald-400/50 bg-emerald-500/15 flex items-center justify-center text-[9px] font-mono font-bold text-emerald-300"
            style={{ animation: `aeCardBentoTile ${dur * 1.2}s ease-out ${0.3 / speed}s infinite`, ...pause }}
          >
            99%
          </div>
        </div>
      );

    case 'card-border-trace-glow':
      return (
        <div className="relative w-52 h-28 rounded-2xl p-[2px] overflow-hidden flex items-center justify-center shadow-2xl select-none">
          <span
            aria-hidden
            className="absolute w-72 h-72 bg-[conic-gradient(from_0deg,transparent_0deg,transparent_250deg,#22d3ee_305deg,#ef4444_345deg,transparent_360deg)]"
            style={{ animation: `aeCardBorderSpin ${dur * 1.1}s linear infinite`, ...pause }}
          />
          <div className="relative z-10 w-full h-full rounded-[14px] bg-slate-950 p-3.5 flex flex-col justify-between">
            <span className="text-[9px] font-mono font-bold text-cyan-300 tracking-widest">TRIM PATHS</span>
            <div>
              <div className="text-xs font-black text-white">Neon Border Trace</div>
              <div className="text-[9px] font-mono text-slate-400 mt-0.5">Loop Offset Expr</div>
            </div>
          </div>
        </div>
      );

    case 'card-magnetic-lean':
      return (
        <div
          key={replaySeed}
          className="w-48 rounded-2xl border border-red-500/55 bg-slate-900 p-3.5 shadow-2xl space-y-1.5 select-none"
          style={{ animation: `aeCardSkewWhip ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono font-black text-red-400 tracking-wider">WHIP SLIDE</span>
            <span className="w-2 h-2 rounded-full bg-red-500" />
          </div>
          <div className="text-xs font-black text-white">Kinetic Skew Snap</div>
          <div className="text-[9px] font-mono text-slate-400">-18° → +8° → 0°</div>
        </div>
      );

    case 'card-accordion-unfold':
      return (
        <div className="w-52 rounded-2xl border border-slate-600/80 bg-slate-900 overflow-hidden shadow-2xl select-none">
          <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-slate-800/80">
            <span className="text-[10px] font-bold text-white">How does it work?</span>
            <span
              className="text-sky-400 text-[10px] leading-none inline-block"
              style={{ animation: `aeCardChevronSpin ${dur * 1.3}s ease-in-out infinite`, ...pause }}
            >
              ▼
            </span>
          </div>
          <div
            className="px-3.5 overflow-hidden"
            style={{ animation: `aeCardAccordionBody ${dur * 1.3}s ease-in-out infinite`, ...pause }}
          >
            <div className="py-2.5 text-[9px] text-slate-300 leading-snug">
              Top edge stays pinned via expression while the card smoothly expands downward.
            </div>
          </div>
        </div>
      );

    case 'card-notification-toast':
      return (
        <div
          key={replaySeed}
          className="w-52 rounded-2xl border border-emerald-500/45 bg-slate-900 px-3.5 py-3 shadow-2xl flex items-center gap-3 select-none"
          style={{ animation: `aeCardToastDrop ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
        >
          <span className="relative flex w-3.5 h-3.5 shrink-0 items-center justify-center">
            <span
              className="absolute inset-0 rounded-full bg-emerald-400"
              style={{ animation: `aeCardPulseRing ${Math.max(0.8, 1.2 / speed)}s ease-out infinite`, ...pause }}
            />
            <span className="relative w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold text-white truncate">Payment Received</div>
            <div className="text-[9px] font-mono text-emerald-300">+$240.00 • Just now</div>
          </div>
        </div>
      );

    case 'card-profile-social-pop':
      return (
        <div
          key={replaySeed}
          className="w-48 rounded-2xl border border-slate-700 bg-slate-900 p-3.5 shadow-2xl space-y-2.5 select-none"
          style={{ animation: `aeCardSlideUp ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-500 border border-white/30 flex items-center justify-center text-[11px] font-black text-white shrink-0">
              AR
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-bold text-white truncate">Alex Rivera</span>
                <span className="w-3 h-3 rounded-full bg-sky-400 text-[7px] text-slate-950 font-black flex items-center justify-center shrink-0">
                  ✓
                </span>
              </div>
              <div className="text-[9px] font-mono text-slate-400">@alexmotions</div>
            </div>
          </div>
          <div className="h-6 w-full rounded-lg bg-sky-500 flex items-center justify-center text-[9px] font-bold text-white">
            + Follow Creator
          </div>
        </div>
      );

    case 'card-pricing-highlight':
      return (
        <div className="flex items-center gap-2 select-none">
          <div className="w-12 h-20 rounded-xl border border-slate-700 bg-slate-900/70 p-1.5 flex flex-col justify-between opacity-55">
            <span className="text-[7px] font-mono text-slate-400">FREE</span>
            <span className="text-[9px] font-black font-mono text-slate-300">$0</span>
          </div>
          <div
            className="relative w-20 h-24 rounded-2xl border border-red-500/80 bg-slate-900 p-2.5 flex flex-col justify-between shadow-xl shadow-red-900/40"
            style={{ animation: `aeCardPricingFocus ${dur * 1.3}s ease-in-out infinite`, ...pause }}
          >
            <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-red-600 text-[7px] font-mono font-bold text-white whitespace-nowrap">
              POPULAR
            </span>
            <div className="mt-1">
              <div className="text-[8px] font-mono text-red-300">PRO</div>
              <div className="text-sm font-black font-mono text-white leading-none">$19</div>
            </div>
            <div className="h-4 w-full rounded-md bg-red-600 flex items-center justify-center text-[7px] font-bold text-white">
              Choose
            </div>
          </div>
          <div className="w-12 h-20 rounded-xl border border-slate-700 bg-slate-900/70 p-1.5 flex flex-col justify-between opacity-55">
            <span className="text-[7px] font-mono text-slate-400">TEAM</span>
            <span className="text-[9px] font-black font-mono text-slate-300">$49</span>
          </div>
        </div>
      );

    case 'card-polaroid-photo-drop':
      return (
        <div
          key={replaySeed}
          className="w-24 h-28 rounded-[3px] bg-slate-100 p-1.5 pb-4 shadow-2xl flex flex-col justify-between select-none"
          style={{ animation: `aeCardPolaroidDrop ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
        >
          <div className="w-full h-16 rounded-[1px] bg-gradient-to-br from-rose-500 via-amber-400 to-sky-500 flex items-end p-1.5">
            <span className="text-[7px] font-mono font-bold text-white drop-shadow">SUNSET</span>
          </div>
          <div className="text-[8px] font-mono font-bold text-slate-700 text-center">Summer &apos;26</div>
        </div>
      );

    case 'card-glitch-cyber-ui':
      return (
        <div className="relative select-none">
          <div
            aria-hidden
            className="absolute inset-0 rounded-2xl border border-red-500/75 translate-x-[3px] -translate-y-[1px]"
            style={{ animation: `aeCardGlitchUi ${dur * 0.9}s steps(3,end) infinite`, ...pause }}
          />
          <div
            className="relative w-52 rounded-2xl border border-cyan-400/80 bg-slate-950 p-3.5 space-y-1.5 shadow-2xl"
            style={{ animation: `aeCardGlitchUi ${dur * 0.9}s steps(4,end) infinite`, ...pause }}
          >
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-mono font-bold text-cyan-300 tracking-widest">HUD_SYS // 09</span>
              <span className="w-2 h-2 bg-red-500" />
            </div>
            <div className="text-xs font-black font-mono text-white">SIGNAL LOCKED</div>
            <div className="text-[9px] font-mono text-cyan-400/85">RGB Burst • 15fps</div>
          </div>
        </div>
      );

    case 'card-dashboard-chart-in': {
      const bars = [38, 62, 48, 82, 68, 100];
      return (
        <div className="w-52 rounded-2xl border border-slate-700 bg-slate-900 p-3.5 shadow-2xl space-y-2 select-none">
          <div className="flex justify-between items-baseline">
            <div>
              <div className="text-[8px] font-mono text-slate-400 uppercase">Monthly Revenue</div>
              <div className="text-sm font-black font-mono text-white leading-tight">$42.8K</div>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-[9px] font-black font-mono text-emerald-400">
              +48%
            </span>
          </div>
          <div className="flex items-end gap-1.5 h-12 pt-1">
            {bars.map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t origin-bottom ${i === bars.length - 1 ? 'bg-emerald-400' : 'bg-sky-500/60'}`}
                style={{
                  height: `${h}%`,
                  animation: `aeCardBarGrow ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) ${(i * 0.06) / speed}s infinite`,
                  ...pause,
                }}
              />
            ))}
          </div>
        </div>
      );
    }

    case 'card-documentary-evidence':
      return (
        <div
          key={replaySeed}
          className="relative w-52 rounded-sm bg-[#f4efe6] text-slate-900 p-3.5 shadow-[0_14px_28px_rgba(0,0,0,0.65)] select-none"
          style={{ animation: `aeCardEvidenceDrop ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
        >
          <span
            aria-hidden
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-4 bg-amber-100/80 border border-amber-200/70 rotate-6 shadow-sm"
          />
          <div className="text-[8px] font-mono font-bold text-slate-500 tracking-widest uppercase">
            Archive • File 04
          </div>
          <div className="mt-1 text-[11px] font-black leading-snug">
            The market{' '}
            <span className="relative inline-block px-0.5">
              <span
                aria-hidden
                className="absolute inset-0 bg-amber-300/90 origin-left -z-0"
                style={{ animation: `aeCardHighlightSwipe ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
              />
              <span className="relative z-10">shifted fast</span>
            </span>{' '}
            in 2026.
          </div>
          <div className="mt-1.5 text-[8px] font-mono text-slate-500">SOURCE: GLOBAL REPORT</div>
        </div>
      );

    case 'card-apple-bento-reveal':
      return (
        <div
          key={replaySeed}
          className="relative w-52 rounded-[20px] border border-white/20 bg-gradient-to-b from-zinc-800/95 to-zinc-950 p-4 text-center shadow-2xl overflow-hidden select-none"
          style={{ animation: `aeCardAppleLift ${dur * 1.35}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
        >
          <span
            aria-hidden
            className="absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-20 rounded-full bg-white/15 blur-xl pointer-events-none"
          />
          <div className="relative z-10 space-y-1">
            <div className="text-[9px] font-mono text-zinc-400 tracking-widest uppercase">Titanium Engine</div>
            <div className="text-xl font-black tracking-tight text-white">3.2× Faster</div>
            <div className="text-[9px] text-zinc-400">Up to 120 fps ProMotion</div>
          </div>
        </div>
      );

    case 'card-iman-gold-luxury':
      return (
        <div className="relative w-52 rounded-2xl p-[1.5px] bg-gradient-to-br from-amber-200 via-amber-500 to-amber-900 shadow-[0_12px_30px_rgba(245,158,11,0.25)] overflow-hidden select-none">
          <div className="relative rounded-[14.5px] bg-[#070709] p-3.5 overflow-hidden flex flex-col justify-between h-24">
            <span
              aria-hidden
              className="absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-amber-200/30 to-transparent pointer-events-none"
              style={{ animation: `aeCardGoldGlint ${dur * 1.25}s ease-in-out infinite`, ...pause }}
            />
            <div className="flex justify-between items-center">
              <span className="text-[8px] font-mono font-bold text-amber-300 tracking-[0.2em]">PRIVATE</span>
              <span className="text-amber-400 text-xs leading-none">◆</span>
            </div>
            <div>
              <div className="text-sm font-black tracking-wide text-amber-100">$12,500</div>
              <div className="text-[8px] font-mono text-amber-400/75 uppercase">Executive Tier</div>
            </div>
          </div>
        </div>
      );

    case 'card-spotify-now-playing': {
      const eq = [0.2, 0.5, 0.1, 0.7, 0.35];
      return (
        <div className="w-52 rounded-2xl border border-slate-700/80 bg-slate-900/95 p-3 shadow-2xl space-y-2.5 select-none">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-400 via-sky-500 to-indigo-600 shrink-0 shadow-md" />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-bold text-white truncate">Midnight Drive</div>
              <div className="text-[8px] font-mono text-slate-400 truncate">Synthwave Studio</div>
            </div>
            <div className="flex items-end gap-0.5 h-5 shrink-0">
              {eq.map((delay, i) => (
                <span
                  key={i}
                  className="w-1 h-full rounded-full bg-emerald-400 origin-bottom"
                  style={{
                    animation: `aeCardEqBounce ${Math.max(0.45, 0.7 / speed)}s ease-in-out ${delay / speed}s infinite`,
                    ...pause,
                  }}
                />
              ))}
            </div>
          </div>
          <div className="w-full h-1 rounded-full bg-slate-700 overflow-hidden">
            <div
              className="h-full bg-emerald-400 rounded-full origin-left"
              style={{ animation: `aeCardProgressScrub ${dur * 1.4}s linear infinite`, ...pause }}
            />
          </div>
        </div>
      );
    }

    case 'card-quote-tweet-float':
      return (
        <div
          className="w-52 rounded-2xl border border-slate-700/80 bg-slate-900 p-3 shadow-2xl space-y-2 select-none"
          style={{ animation: `aeCardQuoteFloat ${dur * 1.3}s ease-in-out infinite`, ...pause }}
        >
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-sky-500 text-white text-[9px] font-black flex items-center justify-center shrink-0">
              M
            </span>
            <div className="min-w-0">
              <div className="text-[9px] font-bold text-white leading-none">Maya Chen <span className="text-sky-400">✓</span></div>
              <div className="text-[8px] font-mono text-slate-400">@mayafilms</div>
            </div>
          </div>
          <p className="text-[9.5px] text-slate-200 leading-snug">
            Great motion design{' '}
            <span className="px-1 rounded bg-sky-500/30 text-sky-200 font-semibold">feels effortless</span>{' '}
            every frame.
          </p>
        </div>
      );

    case 'card-youtube-chapter-card':
      return (
        <div
          key={replaySeed}
          className="w-52 rounded-2xl border border-slate-700/80 bg-slate-950 p-3.5 shadow-2xl space-y-2 select-none"
          style={{ animation: `aeCardSlideUp ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
        >
          <div className="inline-flex px-2 py-0.5 rounded bg-red-600 text-white text-[8px] font-mono font-black tracking-widest">
            CHAPTER 02
          </div>
          <div
            className="h-0.5 w-full bg-red-500 rounded-full origin-left"
            style={{ animation: `aeCardRuleDraw ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          />
          <div className="text-xs font-black text-white leading-tight">Scaling Your Edit</div>
          <div className="text-[8px] font-mono text-slate-400">04:18 — Retention Secret</div>
        </div>
      );

    case 'card-timeline-milestone':
      return (
        <div className="flex items-center gap-2 w-52 select-none">
          <div className="relative w-4 h-24 flex flex-col items-center justify-center shrink-0">
            <span
              className="w-0.5 h-full bg-red-500/70 origin-top"
              style={{ animation: `aeCardTimelineGrow ${dur * 1.3}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
            />
            <span className="absolute w-3 h-3 rounded-full bg-red-500 border-2 border-slate-950 shadow-[0_0_12px_rgba(239,68,68,0.9)]" />
          </div>
          <span
            className="w-4 h-0.5 bg-red-500 origin-left shrink-0"
            style={{ animation: `aeCardRuleDraw ${dur * 1.3}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          />
          <div
            className="flex-1 rounded-xl border border-red-500/40 bg-slate-900 p-3 shadow-xl"
            style={{ animation: `aeCardSlideUp ${dur * 1.3}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            <div className="text-[9px] font-mono font-bold text-red-400">2026</div>
            <div className="text-[11px] font-black text-white leading-tight">Global Launch</div>
            <div className="text-[8px] text-slate-400 mt-0.5">1M+ Creators</div>
          </div>
        </div>
      );

    case 'card-comparison-vs-split':
      return (
        <div className="relative flex items-center gap-2 w-52 select-none">
          <div
            className="flex-1 rounded-xl border border-slate-700 bg-slate-900/80 p-2.5 text-center opacity-75"
            style={{ animation: `aeCardVsLeft ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            <div className="text-[8px] font-mono text-slate-400">OLD</div>
            <div className="text-xs font-black text-slate-300 mt-0.5">30 fps</div>
          </div>
          <span
            className="absolute left-1/2 -translate-x-1/2 z-10 w-7 h-7 rounded-full bg-red-600 border-2 border-slate-950 text-white text-[9px] font-black font-mono flex items-center justify-center shadow-lg"
            style={{ animation: `aeCardVsPop ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            VS
          </span>
          <div
            className="flex-1 rounded-xl border border-emerald-500/60 bg-slate-900 p-2.5 text-center shadow-[0_0_20px_rgba(16,185,129,0.2)]"
            style={{ animation: `aeCardVsRight ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            <div className="text-[8px] font-mono text-emerald-400">NEW</div>
            <div className="text-xs font-black text-white mt-0.5">60 fps</div>
          </div>
        </div>
      );

    case 'card-metric-progress-kpi':
      return (
        <div className="w-52 rounded-2xl border border-emerald-500/35 bg-slate-900 p-3.5 shadow-2xl flex items-center justify-between gap-2 select-none">
          <div className="space-y-1">
            <div className="text-[8px] font-mono text-slate-400 uppercase">Conversion</div>
            <div className="text-sm font-black text-white leading-none">Active KPI</div>
            <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-500/20 text-[8px] font-mono font-bold text-emerald-300">
              +14.2%
            </span>
          </div>
          <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="6" />
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="#10b981"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="175"
                style={{ animation: `aeCardRingDraw ${dur * 1.3}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
              />
            </svg>
            <span className="absolute text-[11px] font-black font-mono text-white">92%</span>
          </div>
        </div>
      );

    case 'card-command-search-bar':
      return (
        <div className="w-52 rounded-2xl border border-slate-600/80 bg-slate-900/95 shadow-2xl overflow-hidden select-none">
          <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-slate-800">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-sky-400 text-[10px]">⌕</span>
              <span className="text-[9px] font-mono text-white truncate">Export 4K preset|</span>
            </div>
            <span className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-[7px] font-mono text-slate-300 shrink-0">
              ⌘K
            </span>
          </div>
          <div className="p-1.5 space-y-1">
            <div
              className="px-2 py-1.5 rounded-lg bg-sky-500/20 border border-sky-500/40 flex items-center justify-between text-[9px] font-mono"
              style={{ animation: `aeCardCmdRow ${dur * 1.3}s ease-in-out infinite`, ...pause }}
            >
              <span className="text-sky-200 font-bold">Render 60fps MP4</span>
              <span className="text-sky-400 text-[8px]">↵</span>
            </div>
            <div className="px-2 py-1 rounded-lg text-[8px] font-mono text-slate-400">
              Save as .MOGRT Template
            </div>
          </div>
        </div>
      );

    case 'card-5-depth-showcase':
      return <ScrollCarouselDemo mode="flat5" isPaused={isPaused} speed={speed} />;

    case 'card-3d-coverflow-ring':
      return <ScrollCarouselDemo mode="ring3d" isPaused={isPaused} speed={speed} />;

    case 'card-curved-arc-gallery':
      return <ScrollCarouselDemo mode="arc" isPaused={isPaused} speed={speed} />;

    case 'card-vertical-film-reel':
      return (
        <div className="relative w-32 h-[126px] overflow-hidden rounded-xl select-none">
          <div
            className="flex flex-col gap-2 py-1"
            style={{ animation: `aeCardVerticalScroll ${Math.max(2.4, dur * 1.4)}s linear infinite`, ...pause }}
          >
            {['REEL 01', 'REEL 02', 'REEL 03', 'REEL 01', 'REEL 02', 'REEL 03'].map((lbl, i) => (
              <div
                key={i}
                className={`h-12 rounded-lg border p-2 flex items-center justify-between shrink-0 ${
                  i % 3 === 1
                    ? 'border-sky-400/75 bg-gradient-to-r from-sky-900/90 to-slate-900'
                    : i % 3 === 2
                    ? 'border-red-400/55 bg-gradient-to-r from-red-950/90 to-slate-900'
                    : 'border-slate-600/80 bg-slate-900'
                }`}
              >
                <span className="text-[9px] font-mono font-bold text-white">{lbl}</span>
                <span className="w-4 h-4 rounded bg-white/15 flex items-center justify-center text-[7px] text-white">▶</span>
              </div>
            ))}
          </div>
          <div aria-hidden className="absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-slate-950 to-transparent pointer-events-none" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-slate-950 to-transparent pointer-events-none" />
        </div>
      );

    case 'card-diagonal-marquee-wall':
      return (
        <div className="relative w-52 h-[116px] overflow-hidden rounded-xl bg-slate-950/60 select-none">
          <div className="flex flex-col gap-1.5 -rotate-6 scale-110 -ml-2 mt-2">
            <div
              className="flex gap-1.5 w-max"
              style={{ animation: `aeCardWallRowLeft ${Math.max(3, dur * 1.8)}s linear infinite`, ...pause }}
            >
              {['01', '02', '03', '04', '01', '02', '03', '04'].map((n, i) => (
                <div
                  key={i}
                  className="w-14 h-9 rounded-md border border-sky-400/35 bg-gradient-to-br from-sky-900/70 to-slate-900 flex items-center justify-center text-[8px] font-mono font-bold text-sky-200 shrink-0"
                >
                  UI {n}
                </div>
              ))}
            </div>
            <div
              className="flex gap-1.5 w-max"
              style={{ animation: `aeCardWallRowRight ${Math.max(3.2, dur * 2)}s linear infinite`, ...pause }}
            >
              {['A', 'B', 'C', 'D', 'A', 'B', 'C', 'D'].map((c, i) => (
                <div
                  key={i}
                  className="w-14 h-9 rounded-md border border-red-400/35 bg-gradient-to-br from-red-950/80 to-slate-900 flex items-center justify-center text-[8px] font-mono font-bold text-red-200 shrink-0"
                >
                  SHOT {c}
                </div>
              ))}
            </div>
            <div
              className="flex gap-1.5 w-max"
              style={{ animation: `aeCardWallRowLeft ${Math.max(3.4, dur * 2.1)}s linear infinite`, ...pause }}
            >
              {['1', '2', '3', '4', '1', '2', '3', '4'].map((c, i) => (
                <div
                  key={i}
                  className="w-14 h-9 rounded-md border border-emerald-400/30 bg-gradient-to-br from-emerald-950/75 to-slate-900 flex items-center justify-center text-[8px] font-mono font-bold text-emerald-200 shrink-0"
                >
                  CUT {c}
                </div>
              ))}
            </div>
          </div>
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(2,6,23,0.92)_100%)] pointer-events-none" />
        </div>
      );

    case 'card-depth-z-zoom-tunnel': {
      const tunnelItems = [
        { tx: '-38px', ty: '-10px', delay: 0, bg: 'from-sky-600/80 to-slate-950', label: '01' },
        { tx: '38px', ty: '8px', delay: 0.75, bg: 'from-red-600/80 to-slate-950', label: '02' },
        { tx: '-32px', ty: '12px', delay: 1.5, bg: 'from-amber-500/80 to-slate-950', label: '03' },
        { tx: '34px', ty: '-12px', delay: 2.25, bg: 'from-emerald-500/80 to-slate-950', label: '04' },
      ];
      return (
        <div className="relative w-52 h-[120px] overflow-hidden flex items-center justify-center select-none">
          <span aria-hidden className="w-10 h-10 rounded-full bg-sky-500/20 blur-md pointer-events-none" />
          {tunnelItems.map((it) => (
            <div
              key={it.label}
              className={`absolute w-14 h-[68px] rounded-lg border border-white/35 bg-gradient-to-b ${it.bg} p-1.5 flex flex-col justify-between shadow-2xl`}
              style={
                {
                  '--tx': it.tx,
                  '--ty': it.ty,
                  animation: `aeCardZTunnel ${Math.max(2.2, dur)}s linear ${it.delay / speed}s infinite`,
                  ...pause,
                } as React.CSSProperties
              }
            >
              <span className="text-[7px] font-mono font-bold text-white/85">{it.label}</span>
              <span className="text-[6px] font-mono text-white/60">Z-FLY</span>
            </div>
          ))}
        </div>
      );
    }

    case 'card-seamless-levitate-loop':
      return (
        <div className="flex flex-col items-center justify-center gap-3 select-none">
          <div
            className="w-44 rounded-2xl border border-sky-400/50 bg-gradient-to-br from-slate-800 to-slate-950 p-3 shadow-2xl"
            style={{ animation: `aeCardLevitate ${dur * 1.1}s ease-in-out infinite`, ...pause }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[8px] font-mono font-bold text-sky-300 tracking-wider">FLOAT LOOP</span>
              <span className="w-2 h-2 rounded-full bg-sky-400" />
            </div>
            <div className="text-xs font-black text-white mt-1">Zero Gravity</div>
            <div className="text-[8px] font-mono text-slate-400">Sine Y + Shadow Sync</div>
          </div>
          <span
            aria-hidden
            className="w-32 h-2.5 rounded-full bg-black/80 blur-[4px]"
            style={{ animation: `aeCardLevitateShadow ${dur * 1.1}s ease-in-out infinite`, ...pause }}
          />
        </div>
      );

    case 'card-breathing-pulse-glow':
      return (
        <div className="relative flex items-center justify-center select-none">
          <span
            aria-hidden
            className="absolute -inset-2 rounded-3xl bg-sky-500/45 blur-xl pointer-events-none"
            style={{ animation: `aeCardBreatheHalo ${dur}s ease-in-out infinite`, ...pause }}
          />
          <div
            className="relative w-48 rounded-2xl border border-sky-400/75 bg-slate-950 p-3.5 shadow-2xl"
            style={{ animation: `aeCardBreathe ${dur}s ease-in-out infinite`, ...pause }}
          >
            <div className="text-[8px] font-mono font-bold text-sky-300 tracking-widest">AMBIENT LOOP</div>
            <div className="text-xs font-black text-white mt-1">Breathing Halo</div>
            <div className="text-[8px] font-mono text-slate-400 mt-0.5">Scale 97% ↔ 104%</div>
          </div>
        </div>
      );

    case 'card-orbit-floating-trio':
      return (
        <div className="relative w-52 h-[118px] flex items-center justify-center select-none">
          <span className="w-8 h-8 rounded-xl bg-red-600/20 border border-red-500/50 text-[8px] font-mono font-black text-red-300 flex items-center justify-center">
            CORE
          </span>
          <div
            className="absolute px-2 py-1 rounded-lg border border-sky-400/60 bg-slate-900 text-[8px] font-mono font-bold text-sky-200 shadow-lg"
            style={{ animation: `aeCardOrbitA ${dur * 1.6}s linear infinite`, ...pause }}
          >
            UI
          </div>
          <div
            className="absolute px-2 py-1 rounded-lg border border-emerald-400/60 bg-slate-900 text-[8px] font-mono font-bold text-emerald-200 shadow-lg"
            style={{ animation: `aeCardOrbitB ${dur * 1.6}s linear infinite`, ...pause }}
          >
            FX
          </div>
          <div
            className="absolute px-2 py-1 rounded-lg border border-amber-400/60 bg-slate-900 text-[8px] font-mono font-bold text-amber-200 shadow-lg"
            style={{ animation: `aeCardOrbitC ${dur * 1.6}s linear infinite`, ...pause }}
          >
            3D
          </div>
        </div>
      );

    case 'card-pendulum-sway-hang':
      return (
        <div className="relative h-[120px] flex flex-col items-center justify-start select-none">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-300 border border-slate-950 z-10 shadow" />
          <div
            className="origin-top flex flex-col items-center"
            style={{ animation: `aeCardPendulum ${dur * 0.9}s ease-in-out infinite`, ...pause }}
          >
            <span className="w-px h-5 bg-slate-500" />
            <div className="w-28 rounded-xl border border-amber-400/60 bg-gradient-to-b from-slate-800 to-slate-950 p-2.5 text-center shadow-2xl">
              <span className="block w-2 h-2 rounded-full bg-slate-950 border border-slate-600 mx-auto mb-1" />
              <div className="text-[8px] font-mono text-amber-300 font-bold">VIP PASS</div>
              <div className="text-sm font-black text-white leading-tight">-30%</div>
            </div>
          </div>
        </div>
      );

    case 'card-liquid-gradient-border':
      return (
        <div className="relative w-52 h-24 rounded-2xl p-[2px] overflow-hidden flex items-center justify-center shadow-2xl select-none">
          <span
            aria-hidden
            className="absolute w-72 h-72 bg-[conic-gradient(from_0deg,#22d3ee,#a855f7,#ec4899,#f59e0b,#22d3ee)]"
            style={{ animation: `aeCardFluidRim ${dur * 1.2}s linear infinite`, ...pause }}
          />
          <div className="relative z-10 w-full h-full rounded-[14px] bg-[#070b14] p-3.5 flex flex-col justify-between">
            <span className="text-[8px] font-mono font-bold text-fuchsia-300 tracking-widest">LIQUID AURA</span>
            <div>
              <div className="text-xs font-black text-white">Iridescent Rim</div>
              <div className="text-[8px] font-mono text-slate-400">Infinite Gradient Loop</div>
            </div>
          </div>
        </div>
      );

    case 'card-infinite-stack-wave':
      return (
        <div className="relative w-44 h-24 flex items-center justify-center select-none">
          {[3, 2, 1, 0].map((idx) => (
            <div
              key={idx}
              className={`absolute w-36 h-16 rounded-xl border ${
                idx === 0
                  ? 'border-sky-400/80 bg-slate-800 p-2.5 flex flex-col justify-between shadow-2xl'
                  : 'border-slate-700 bg-slate-900/90'
              }`}
              style={{
                top: `${16 - idx * 5}px`,
                transform: `scale(${1 - idx * 0.06})`,
                opacity: 1 - idx * 0.18,
                zIndex: 10 - idx,
                animation: `aeCardStackWave ${dur * 0.9}s ease-in-out ${(idx * 0.16) / speed}s infinite`,
                ...pause,
              }}
            >
              {idx === 0 && (
                <>
                  <span className="text-[8px] font-mono font-bold text-sky-300">WAVE LOOP</span>
                  <span className="text-[11px] font-black text-white leading-none">4-Layer Ripple</span>
                </>
              )}
            </div>
          ))}
        </div>
      );

    case 'card-flip-clock-calendar':
      return (
        <div className="relative w-24 h-24 rounded-2xl bg-slate-950 border border-slate-700 shadow-2xl flex flex-col overflow-hidden select-none [perspective:400px]">
          <div className="relative flex-1 bg-slate-800 flex items-end justify-center overflow-hidden">
            <span className="text-3xl font-black font-mono text-white translate-y-1/2">26</span>
          </div>
          <div
            className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-slate-700 to-slate-800 border-b border-black/80 flex items-end justify-center overflow-hidden origin-bottom z-10"
            style={{ animation: `aeCardFlipFlap ${dur * 1.1}s ease-in-out infinite`, ...pause }}
          >
            <span className="text-3xl font-black font-mono text-white translate-y-1/2">25</span>
          </div>
          <div className="relative flex-1 bg-slate-900 border-t border-black flex items-start justify-center overflow-hidden">
            <span className="text-3xl font-black font-mono text-white -translate-y-1/2">26</span>
          </div>
          <span className="absolute top-1 left-2 text-[7px] font-mono text-sky-300 font-bold z-20">DEC</span>
        </div>
      );

    case 'card-shutter-slice-open':
      return (
        <div className="flex gap-1 w-48 h-24 select-none">
          <div
            className="flex-1 rounded-l-xl bg-gradient-to-b from-sky-600 to-slate-900 border border-sky-400/50 flex items-center justify-center text-[10px] font-black font-mono text-white"
            style={{ animation: `aeCardSliceLeft ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            SL
          </div>
          <div
            className="flex-1 bg-gradient-to-b from-red-600 to-slate-900 border border-red-400/50 flex items-center justify-center text-[10px] font-black font-mono text-white"
            style={{ animation: `aeCardSliceRight ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) ${0.08 / speed}s infinite`, ...pause }}
          >
            IC
          </div>
          <div
            className="flex-1 rounded-r-xl bg-gradient-to-b from-emerald-600 to-slate-900 border border-emerald-400/50 flex items-center justify-center text-[10px] font-black font-mono text-white"
            style={{ animation: `aeCardSliceLeft ${dur * 1.25}s cubic-bezier(0.16,1,0.3,1) ${0.16 / speed}s infinite`, ...pause }}
          >
            ED
          </div>
        </div>
      );

    case 'card-radar-scan-sweep':
      return (
        <div className="relative w-52 h-24 rounded-2xl border border-emerald-500/45 bg-slate-950 p-3.5 overflow-hidden flex flex-col justify-between shadow-2xl select-none">
          <div
            aria-hidden
            className="absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-transparent via-emerald-400/20 to-emerald-400/75 border-r-2 border-emerald-300 pointer-events-none"
            style={{ animation: `aeCardScannerSweep ${dur * 1.15}s ease-in-out infinite`, ...pause }}
          />
          <div className="flex justify-between items-center relative z-10">
            <span className="text-[8px] font-mono font-bold text-emerald-400 tracking-widest">SCANNING...</span>
            <span className="text-[8px] font-mono text-slate-500">ID 8492</span>
          </div>
          <div className="relative z-10">
            <div className="text-xs font-black font-mono text-white">VERIFIED PASS</div>
            <div className="text-[8px] font-mono text-slate-400">Ping-Pong Loop Expr</div>
          </div>
        </div>
      );

    case 'card-vinyl-sleeve-slide':
      return (
        <div className="relative w-44 h-24 flex items-center justify-center -ml-6 select-none">
          <div
            className="absolute w-20 h-20 rounded-full bg-slate-900 border-2 border-slate-700 flex items-center justify-center shadow-2xl"
            style={{ animation: `aeCardVinylSlide ${dur * 1.3}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            <div
              className="w-full h-full rounded-full flex items-center justify-center bg-[repeating-radial-gradient(circle,#1e293b_0px,#1e293b_2px,#0f172a_3px,#0f172a_5px)]"
              style={{ animation: `aeCardVinylSpin ${Math.max(1.8, dur)}s linear infinite`, ...pause }}
            >
              <span className="w-7 h-7 rounded-full bg-gradient-to-tr from-red-600 to-amber-400 border border-white/40 flex items-center justify-center text-[6px] font-mono font-black text-white">
                LP
              </span>
            </div>
          </div>
          <div className="relative z-10 w-24 h-24 rounded-xl border border-slate-600 bg-gradient-to-br from-rose-600 via-slate-900 to-slate-950 p-2.5 flex flex-col justify-between shadow-2xl">
            <span className="text-[7px] font-mono font-bold text-rose-200">ALBUM</span>
            <div>
              <div className="text-[10px] font-black text-white leading-tight">Neon Nights</div>
              <div className="text-[7px] font-mono text-slate-300">33 RPM</div>
            </div>
          </div>
        </div>
      );

    case 'card-ribbon-fold-unwrap':
      return (
        <div className="flex items-center [perspective:600px] select-none">
          <div
            className="w-12 h-20 rounded-l-lg border border-sky-400/50 bg-slate-800 origin-right flex items-center justify-center text-[8px] font-mono font-bold text-sky-300"
            style={{ animation: `aeCardTrifoldLeft ${dur * 1.35}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            01
          </div>
          <div className="w-14 h-20 border-y border-sky-300/70 bg-gradient-to-b from-slate-700 to-slate-900 flex flex-col items-center justify-center shadow-2xl z-10">
            <span className="text-[8px] font-mono font-bold text-white">FOLD</span>
            <span className="text-[7px] font-mono text-sky-300">02</span>
          </div>
          <div
            className="w-12 h-20 rounded-r-lg border border-sky-400/50 bg-slate-800 origin-left flex items-center justify-center text-[8px] font-mono font-bold text-sky-300"
            style={{ animation: `aeCardTrifoldRight ${dur * 1.35}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            03
          </div>
        </div>
      );

    case 'card-magnetic-dot-grid':
      return (
        <div
          className="relative w-52 h-24 rounded-2xl border border-slate-700 bg-[#090d16] p-3.5 overflow-hidden flex flex-col justify-between shadow-2xl select-none"
          style={{
            backgroundImage: 'radial-gradient(rgba(148,163,184,0.22) 1px, transparent 1px)',
            backgroundSize: '12px 12px',
          }}
        >
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 -ml-14 -mt-14 w-28 h-28 rounded-full bg-sky-500/35 blur-2xl pointer-events-none"
            style={{ animation: `aeCardSpotlightDrift ${dur * 1.5}s ease-in-out infinite`, ...pause }}
          />
          <span className="relative z-10 text-[8px] font-mono font-bold text-sky-300 tracking-widest">SPOTLIGHT GLOW</span>
          <div className="relative z-10">
            <div className="text-xs font-black text-white">Cursor Dot Grid</div>
            <div className="text-[8px] font-mono text-slate-400">Figure-8 Drift Expr</div>
          </div>
        </div>
      );

    case 'card-ticker-stat-swap':
      return (
        <div className="w-48 h-20 rounded-2xl border border-emerald-500/40 bg-slate-900 px-4 overflow-hidden shadow-2xl select-none">
          <div
            className="flex flex-col"
            style={{ animation: `aeCardStatSwap ${Math.max(2.6, dur * 1.35)}s cubic-bezier(0.16,1,0.3,1) infinite`, ...pause }}
          >
            {[
              { l: 'ACTIVE USERS', v: '120K', c: 'text-sky-400' },
              { l: 'MONTHLY REV', v: '$48K', c: 'text-emerald-400' },
              { l: 'APP RATING', v: '4.9 ★', c: 'text-amber-300' },
              { l: 'ACTIVE USERS', v: '120K', c: 'text-sky-400' },
            ].map((s, i) => (
              <div key={i} className="h-20 flex flex-col justify-center shrink-0">
                <span className="text-[8px] font-mono text-slate-400 tracking-widest">{s.l}</span>
                <span className={`text-xl font-black font-mono leading-tight ${s.c}`}>{s.v}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'card-perspective-floor-glide':
      return (
        <div className="relative w-52 h-[116px] overflow-hidden flex items-center justify-center rounded-xl bg-slate-950 select-none">
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(56,189,248,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.28) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
              transform: 'perspective(220px) rotateX(62deg) scale(1.4)',
            }}
          />
          {[0, 1.05, 2.1].map((delay, i) => (
            <div
              key={i}
              className="absolute w-32 h-14 rounded-xl border border-sky-400/70 bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center text-[10px] font-mono font-black text-sky-200 shadow-2xl"
              style={{
                animation: `aeCardFloorGlide ${Math.max(2.6, dur)}s linear ${delay / speed}s infinite`,
                ...pause,
              }}
            >
              FLOOR CARD 0{i + 1}
            </div>
          ))}
          <div aria-hidden className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-slate-950 to-transparent pointer-events-none" />
        </div>
      );

    default:
      return null;
  }
});
