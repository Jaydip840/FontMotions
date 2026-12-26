import React from 'react';

// Curated typography & After Effects layer cards for the ambient background reel
const FILM_ROW_1 = [
  { id: 'COMP 01', font: 'Akira Expanded', tag: 'Position + Opacity', specimen: 'THE QUICK BROWN FOX', glyphs: '◆ 0f → 45f', scene: 'TEXT LAYER • 60FPS', barColor: 'bg-violet-400/70' },
  { id: 'COMP 02', font: 'Cinzel Noir', tag: 'Tracking Spread', specimen: 'LEGENDARY HERITAGE', glyphs: '◆ EASE OUT 88%', scene: 'TEXT LAYER • 24FPS', barColor: 'bg-sky-400/70' },
  { id: 'COMP 03', font: 'Syne Variable', tag: 'Trim Paths', specimen: 'CREATIVE REVOLUTION', glyphs: '◆ 0% → 100%', scene: 'SHAPE LAYER • 60FPS', barColor: 'bg-red-400/70' },
  { id: 'COMP 04', font: 'Monument Extended', tag: '3D Extruded', specimen: 'FUTURE ARCHITECTURE', glyphs: '◆ CINEMA 4D', scene: '3D LAYER • 60FPS', barColor: 'bg-amber-400/70' },
  { id: 'COMP 05', font: 'Cabinet Grotesk', tag: 'Graph Editor', specimen: 'DIGITAL PRECISION', glyphs: '◆ SPEED 90%', scene: 'KEYFRAME • 60FPS', barColor: 'bg-emerald-400/70' },
  { id: 'COMP 06', font: 'Clash Display', tag: 'Inertial Bounce', specimen: 'UNLEASH CREATIVITY', glyphs: '◆ EXPR: WIGGLE', scene: 'EXPRESSION • 60FPS', barColor: 'bg-rose-400/70' }
];

const FILM_ROW_2 = [
  { id: 'COMP 07', font: 'Bebas Neue', tag: 'Scale Pop', specimen: 'HEADLINE MASTERPIECE', glyphs: '◆ 0% → 115%', scene: 'TEXT LAYER • 60FPS', barColor: 'bg-sky-400/70' },
  { id: 'COMP 08', font: 'Playfair Display', tag: 'Alpha Matte', specimen: 'ELEGANCE & GRACE', glyphs: '◆ MASK REVEAL', scene: 'MATTE LAYER • 24FPS', barColor: 'bg-violet-400/70' },
  { id: 'COMP 09', font: 'Space Grotesk', tag: 'Slider Control', specimen: 'INTERFACE TELEMETRY', glyphs: '◆ 0 → 1,000,000', scene: 'COUNTER • 60FPS', barColor: 'bg-emerald-400/70' },
  { id: 'COMP 10', font: 'Plus Jakarta Sans', tag: 'Easy Ease F9', specimen: 'WORLD-CLASS DESIGN', glyphs: '◆ INFLUENCE 86%', scene: 'KEYFRAME • 60FPS', barColor: 'bg-amber-400/70' },
  { id: 'COMP 11', font: 'Outfit Variable', tag: 'Null Object Rig', specimen: 'MINIMAL TYPOGRAPHY', glyphs: '◆ PARENT: CTRL', scene: 'NULL RIG • 60FPS', barColor: 'bg-red-400/70' },
  { id: 'COMP 12', font: 'Cyberpunk Glitch', tag: 'RGB Split FX', specimen: 'NEON MATRIX SYSTEM', glyphs: '◆ 15 FPS BOIL', scene: 'ADJUSTMENT • 30FPS', barColor: 'bg-cyan-400/70' }
];

const FILM_ROW_3 = [
  { id: 'COMP 13', font: 'Vogue Display', tag: 'CC Light Sweep', specimen: 'HAUTE COUTURE 2026', glyphs: '◆ ANGLE -35°', scene: 'TEXT LAYER • 60FPS', barColor: 'bg-amber-400/70' },
  { id: 'COMP 14', font: 'Thunder Bold', tag: 'Motion Blur', specimen: 'MAXIMUM VISUAL IMPACT', glyphs: '◆ SHUTTER 270°', scene: 'CAMERA • 60FPS', barColor: 'bg-red-400/70' },
  { id: 'COMP 15', font: 'Satoshi Sans', tag: 'UI Card Morph', specimen: 'ENGINEERED ACCURACY', glyphs: '◆ PATH SIZE', scene: 'SHAPE LAYER • 60FPS', barColor: 'bg-sky-400/70' },
  { id: 'COMP 16', font: 'Ethereal Serif', tag: 'Rack Focus', specimen: 'POETRY IN MOTION', glyphs: '◆ BLUR 24 → 0', scene: 'EFFECT • 24FPS', barColor: 'bg-violet-400/70' },
  { id: 'COMP 17', font: 'Krona One', tag: 'Ring Carousel', specimen: 'ASTRONOMICAL SCALE', glyphs: '◆ RADIUS 620px', scene: '3D NULL • 60FPS', barColor: 'bg-emerald-400/70' },
  { id: 'COMP 18', font: 'Bricolage Grotesque', tag: 'Turbulent Boils', specimen: 'AUTHENTIC CHARACTER', glyphs: '◆ POSTERIZE 8', scene: 'FX LAYER • 24FPS', barColor: 'bg-rose-400/70' }
];

const AELayerCard: React.FC<{ item: typeof FILM_ROW_1[0] }> = React.memo(({ item }) => {
  return (
    <div className="w-80 sm:w-96 h-36 sm:h-40 rounded-2xl bg-slate-900/90 border border-slate-800/80 flex flex-col justify-between p-3.5 relative overflow-hidden shrink-0 pointer-events-none">
      {/* AE Timeline Layer Header */}
      <div className="flex justify-between items-center opacity-70 pb-1.5 border-b border-slate-700/50 text-[10px] font-mono text-slate-300 select-none">
        <div className="flex gap-1.5 items-center">
          {/* Authentic AE Text / Layer indicator square */}
          <span className="w-3.5 h-3.5 rounded-[3px] bg-red-600/25 border border-red-400/50 text-[8px] font-black text-red-300 flex items-center justify-center">
            T
          </span>
          {/* Easy-Ease Keyframe Diamonds */}
          <span className="w-1.5 h-1.5 rotate-45 bg-sky-300/80 ml-0.5" />
          <span className="w-1.5 h-1.5 rotate-45 bg-amber-300/80" />
        </div>
        <span className="tracking-widest text-[9px] uppercase text-red-400 font-bold">{item.scene}</span>
        <span className="text-[8px] text-slate-400 font-mono">fx</span>
      </div>

      {/* Frame Center: Font Specimen & Property Tag */}
      <div className="my-auto space-y-1">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-white font-extrabold tracking-wide text-xs sm:text-sm">{item.font}</span>
          <span className="text-sky-300 font-bold text-[9px] bg-sky-950/70 px-2 py-0.5 rounded-full border border-sky-500/30">{item.tag}</span>
        </div>
        <div className="text-sm sm:text-base font-black text-slate-100 tracking-wider truncate font-mono">
          {item.specimen}
        </div>
      </div>

      {/* Frame Bottom: Mini AE Timeline Duration Bar + Keyframe Readout */}
      <div className="space-y-1.5 opacity-70 pt-1.5 border-t border-slate-700/50 text-[10px] font-mono text-slate-300 select-none">
        <div className="w-full h-1 rounded-full bg-slate-800/90 relative overflow-hidden">
          <span className={`absolute inset-y-0 left-[12%] w-[64%] rounded-full ${item.barColor}`} />
          <span className="absolute top-1/2 left-[12%] -translate-y-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-white" />
          <span className="absolute top-1/2 left-[76%] -translate-y-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45 bg-white" />
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-300 font-bold text-[9px]">{item.glyphs}</span>
          <span className="text-red-400 font-bold text-[9px]">{item.id}</span>
        </div>
      </div>
    </div>
  );
});

export const AnimatedBackground: React.FC = React.memo(() => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-slate-950" style={{ contain: 'strict' }}>
      
      {/* 1. DIAGONAL FLOWING AFTER EFFECTS LAYER CARDS */}
      <div 
        className="absolute -inset-x-48 -inset-y-72 flex flex-col gap-8 sm:gap-10 justify-center opacity-[0.26] select-none"
        style={{
          transform: 'rotate(-18deg) scale(1.15) translateZ(0)',
          transformOrigin: 'center center',
        }}
      >
        {/* ROW 1 */}
        <div className="flex gap-6 animate-film-row-1 w-max">
          {[...FILM_ROW_1, ...FILM_ROW_1].map((item, idx) => (
            <AELayerCard key={`r1-${idx}`} item={item} />
          ))}
        </div>

        {/* ROW 2 */}
        <div className="flex gap-6 animate-film-row-2 w-max ml-[-140px]">
          {[...FILM_ROW_2, ...FILM_ROW_2].map((item, idx) => (
            <AELayerCard key={`r2-${idx}`} item={item} />
          ))}
        </div>

        {/* ROW 3 */}
        <div className="flex gap-6 animate-film-row-3 w-max ml-[-280px]">
          {[...FILM_ROW_3, ...FILM_ROW_3].map((item, idx) => (
            <AELayerCard key={`r3-${idx}`} item={item} />
          ))}
        </div>
      </div>

      {/* 2. SUBTLE AE VIEWPORT COMPOSITION GUIDES & SAFE-AREA CORNERS */}
      <div className="absolute inset-6 sm:inset-10 opacity-[0.14] select-none">
        {/* 4 Composition Corner Brackets */}
        <span className="absolute top-0 left-0 w-6 h-6 border-t border-l border-sky-400/80" />
        <span className="absolute top-0 right-0 w-6 h-6 border-t border-r border-sky-400/80" />
        <span className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-sky-400/80" />
        <span className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-sky-400/80" />

        {/* Faint AE Comp Crosshair Anchor Point at Exact Center */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 opacity-70">
          <span className="absolute left-1/2 top-0 bottom-0 w-px bg-red-400/60 -translate-x-1/2" />
          <span className="absolute top-1/2 left-0 right-0 h-px bg-red-400/60 -translate-y-1/2" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border border-red-400/80" />
        </div>

        {/* Faint Top-Left Comp Label */}
        <div className="absolute top-1.5 left-8 hidden sm:flex items-center gap-2 text-[9px] font-mono text-sky-300/90 tracking-widest uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/90" />
          <span>COMP: FONTMOTIONS_MAIN</span>
          <span className="text-slate-500">|</span>
          <span>1920×1080 • 60.00 FPS</span>
        </div>

        {/* Faint Top-Right Graph Editor Bezier Curve Overlay */}
        <svg
          className="absolute top-8 right-2 hidden md:block w-44 h-24 opacity-80"
          viewBox="0 0 180 96"
          fill="none"
          aria-hidden
        >
          <path d="M12 80 C 60 80, 72 16, 168 16" stroke="rgba(56,189,248,0.65)" strokeWidth="1.4" />
          <line x1="12" y1="80" x2="64" y2="80" stroke="rgba(248,113,113,0.75)" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="168" y1="16" x2="88" y2="16" stroke="rgba(248,113,113,0.75)" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="64" cy="80" r="2.8" fill="#f87171" />
          <circle cx="88" cy="16" r="2.8" fill="#f87171" />
          <rect x="8" y="76" width="8" height="8" transform="rotate(45 12 80)" fill="#38bdf8" />
          <rect x="164" y="12" width="8" height="8" transform="rotate(45 168 16)" fill="#38bdf8" />
          <text x="14" y="92" fill="rgba(148,163,184,0.8)" fontSize="8" fontFamily="monospace">
            EASY EASE • 88%
          </text>
        </svg>
      </div>

      {/* 3. SUBTLE FLOATING KEYFRAME DIAMONDS (Pure GPU Drift) */}
      <div className="absolute inset-0 overflow-hidden opacity-[0.22]" aria-hidden>
        {[
          { left: '12%', top: '24%', size: 'w-2 h-2', color: 'border-sky-400', delay: '0s', dur: '6s' },
          { left: '84%', top: '38%', size: 'w-2.5 h-2.5', color: 'border-amber-400', delay: '1.2s', dur: '7s' },
          { left: '22%', top: '72%', size: 'w-2 h-2', color: 'border-red-400', delay: '2.1s', dur: '6.5s' },
          { left: '76%', top: '78%', size: 'w-2 h-2', color: 'border-emerald-400', delay: '0.6s', dur: '8s' },
          { left: '48%', top: '16%', size: 'w-1.5 h-1.5', color: 'border-sky-300', delay: '1.8s', dur: '7.5s' },
        ].map((kf, i) => (
          <span
            key={i}
            className={`absolute ${kf.size} ${kf.color} border rotate-45 ae-kf-float`}
            style={{ left: kf.left, top: kf.top, animationDelay: kf.delay, animationDuration: kf.dur }}
          />
        ))}
      </div>

      {/* 4. ATMOSPHERIC VIGNETTE OVERLAY (keeps foreground cards 100% readable) */}
      <div 
        className="absolute inset-0" 
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(2, 6, 23, 0.28) 0%, rgba(2, 6, 23, 0.7) 70%, rgba(2, 6, 23, 0.95) 100%)'
        }}
      />

      {/* 5. MICRO COMPOSITION GRID */}
      <div 
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.16) 1px, transparent 1px)`,
          backgroundSize: '48px 48px'
        }}
      />

      {/* 6. SUBTLE BOTTOM AE TIMELINE RULER & GLIDING PLAYHEAD (CTI) */}
      <div className="absolute bottom-0 inset-x-0 h-8 opacity-[0.2] select-none overflow-hidden" aria-hidden>
        {/* Ruler Ticks */}
        <div
          className="absolute inset-x-0 bottom-0 h-3"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to right, rgba(148,163,184,0.45) 0px, rgba(148,163,184,0.45) 1px, transparent 1px, transparent 16px), repeating-linear-gradient(to right, rgba(248,113,113,0.7) 0px, rgba(248,113,113,0.7) 1px, transparent 1px, transparent 96px)',
            backgroundSize: '100% 6px, 100% 11px',
            backgroundPosition: 'bottom left, bottom left',
            backgroundRepeat: 'repeat-x',
          }}
        />
        {/* Gliding Blue/Red AE CTI Playhead Needle */}
        <div className="absolute inset-y-0 left-0 w-px bg-sky-400/90 ae-cti-glide">
          <span className="absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-2 rounded-b-sm bg-sky-400" />
        </div>
      </div>

      {/* Scoped GPU-only Keyframes */}
      <style>{`
        @keyframes filmScroll1 {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes filmScroll2 {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes filmScroll3 {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes aeKfFloat {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(45deg) scale(1); opacity: 0.45; }
          50% { transform: translate3d(0, -12px, 0) rotate(45deg) scale(1.25); opacity: 1; }
        }
        @keyframes aeCtiGlide {
          0% { transform: translate3d(0vw, 0, 0); }
          100% { transform: translate3d(100vw, 0, 0); }
        }
        .animate-film-row-1 {
          animation: filmScroll1 70s linear infinite;
          will-change: transform;
        }
        .animate-film-row-2 {
          animation: filmScroll2 85s linear infinite;
          will-change: transform;
        }
        .animate-film-row-3 {
          animation: filmScroll3 65s linear infinite;
          will-change: transform;
        }
        .ae-kf-float {
          animation: aeKfFloat 7s ease-in-out infinite;
          will-change: transform, opacity;
        }
        .ae-cti-glide {
          animation: aeCtiGlide 22s linear infinite;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-film-row-1,
          .animate-film-row-2,
          .animate-film-row-3,
          .ae-kf-float,
          .ae-cti-glide {
            animation: none;
          }
        }
      `}</style>

    </div>
  );
});
