import React from 'react';

// Film frames data representing curated typography reels
const FILM_ROW_1 = [
  { id: 'F-01', font: 'Akira Expanded', tag: 'Display / Ultra Bold', specimen: 'THE QUICK BROWN FOX', glyphs: 'Aa Bb Gg 123', scene: 'SCENE 01 / 24FPS' },
  { id: 'F-02', font: 'Cinzel Noir', tag: 'Classic Serif', specimen: 'LEGENDARY HERITAGE', glyphs: 'Kk Rr Xx &?!', scene: 'SCENE 02 / 24FPS' },
  { id: 'F-03', font: 'Syne Variable', tag: 'Avant Garde', specimen: 'CREATIVE REVOLUTION', glyphs: '01 02 03 04', scene: 'SCENE 03 / 24FPS' },
  { id: 'F-04', font: 'Monument Extended', tag: 'Brutalist Wide', specimen: 'FUTURE ARCHITECTURE', glyphs: 'Ww Mm Qq $$', scene: 'SCENE 04 / 24FPS' },
  { id: 'F-05', font: 'Cabinet Grotesk', tag: 'Neo Modern', specimen: 'DIGITAL PRECISION', glyphs: 'Aa Ee Ii Oo', scene: 'SCENE 05 / 24FPS' },
  { id: 'F-06', font: 'Clash Display', tag: 'Contemporary', specimen: 'UNLEASH CREATIVITY', glyphs: '789 456 123', scene: 'SCENE 06 / 24FPS' }
];

const FILM_ROW_2 = [
  { id: 'F-07', font: 'Bebas Neue', tag: 'Condensed Bold', specimen: 'HEADLINE MASTERPIECE', glyphs: 'AA BB CC 99', scene: 'SCENE 07 / 24FPS' },
  { id: 'F-08', font: 'Playfair Display', tag: 'Editorial Luxury', specimen: 'ELEGANCE & GRACE', glyphs: 'Ff Jj Qq ##', scene: 'SCENE 08 / 24FPS' },
  { id: 'F-09', font: 'Space Grotesk', tag: 'Tech Monospace', specimen: 'INTERFACE TELEMETRY', glyphs: '0x7F <CODE>', scene: 'SCENE 09 / 24FPS' },
  { id: 'F-10', font: 'Plus Jakarta Sans', tag: 'Clean Geometric', specimen: 'WORLD-CLASS DESIGN', glyphs: 'Aa Zz 100%', scene: 'SCENE 10 / 24FPS' },
  { id: 'F-11', font: 'Outfit Variable', tag: 'Modern Sans', specimen: 'MINIMAL TYPOGRAPHY', glyphs: 'Xx Yy Zz ()', scene: 'SCENE 11 / 24FPS' },
  { id: 'F-12', font: 'Cyberpunk Glitch', tag: 'Futuristic', specimen: 'NEON MATRIX SYSTEM', glyphs: '>>> READY', scene: 'SCENE 12 / 24FPS' }
];

const FILM_ROW_3 = [
  { id: 'F-13', font: 'Vogue Display', tag: 'High Fashion Serif', specimen: 'HAUTE COUTURE 2026', glyphs: 'Vv Gg Uu %%', scene: 'SCENE 13 / 24FPS' },
  { id: 'F-14', font: 'Thunder Bold', tag: 'Ultra Compressed', specimen: 'MAXIMUM VISUAL IMPACT', glyphs: 'TT HH NN !!', scene: 'SCENE 14 / 24FPS' },
  { id: 'F-15', font: 'Satoshi Sans', tag: 'Neo Grotesk', specimen: 'ENGINEERED ACCURACY', glyphs: 'Aa Bb Cc Dd', scene: 'SCENE 15 / 24FPS' },
  { id: 'F-16', font: 'Ethereal Serif', tag: 'Delicate Roman', specimen: 'POETRY IN MOTION', glyphs: 'Ll Mm Nn **', scene: 'SCENE 16 / 24FPS' },
  { id: 'F-17', font: 'Krona One', tag: 'Semi Expanded', specimen: 'ASTRONOMICAL SCALE', glyphs: '00 11 22 33', scene: 'SCENE 17 / 24FPS' },
  { id: 'F-18', font: 'Bricolage Grotesque', tag: 'Expressive', specimen: 'AUTHENTIC CHARACTER', glyphs: 'Qq Ww Ee Rr', scene: 'SCENE 18 / 24FPS' }
];

const FilmClipCard: React.FC<{ item: typeof FILM_ROW_1[0] }> = React.memo(({ item }) => {
  return (
    <div className="w-80 sm:w-96 h-36 sm:h-40 rounded-2xl bg-slate-900/90 border border-slate-800/80 flex flex-col justify-between p-3.5 relative overflow-hidden shrink-0 pointer-events-none">
      {/* 35mm Movie Film Sprocket Holes (Top & Bottom) */}
      <div className="flex justify-between items-center opacity-60 pb-1.5 border-b border-slate-700/50 text-[10px] font-mono text-slate-300 select-none">
        <div className="flex gap-1.5 items-center">
          <span className="w-1.5 h-1.5 rounded-sm bg-slate-300" />
          <span className="w-1.5 h-1.5 rounded-sm bg-slate-300" />
          <span className="w-1.5 h-1.5 rounded-sm bg-slate-300" />
        </div>
        <span className="tracking-widest text-[9px] uppercase text-red-400 font-bold">{item.scene}</span>
        <div className="flex gap-1.5 items-center">
          <span className="w-1.5 h-1.5 rounded-sm bg-slate-300" />
          <span className="w-1.5 h-1.5 rounded-sm bg-slate-300" />
          <span className="w-1.5 h-1.5 rounded-sm bg-slate-300" />
        </div>
      </div>

      {/* Frame Center: Font Specimen & Title */}
      <div className="my-auto space-y-1">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-white font-extrabold tracking-wide text-xs sm:text-sm">{item.font}</span>
          <span className="text-red-400 font-bold text-[9px] bg-red-950/60 px-2 py-0.5 rounded-full border border-red-500/30">{item.tag}</span>
        </div>
        <div className="text-sm sm:text-base font-black text-slate-100 tracking-wider truncate font-mono">
          {item.specimen}
        </div>
      </div>

      {/* Frame Bottom: Glyphs & Reel ID */}
      <div className="flex justify-between items-center opacity-60 pt-1.5 border-t border-slate-700/50 text-[10px] font-mono text-slate-300 select-none">
        <span className="text-slate-300 font-bold text-[10px]">{item.glyphs}</span>
        <span className="text-red-400 font-bold text-[10px]">{item.id}</span>
      </div>
    </div>
  );
});

export const AnimatedBackground: React.FC = React.memo(() => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-slate-950" style={{ contain: 'strict' }}>
      
      {/* 1. DIAGONAL MOVIE CLIPS STRIP CONTAINER (Lightweight subtle drift) */}
      <div 
        className="absolute -inset-x-48 -inset-y-72 flex flex-col gap-8 sm:gap-10 justify-center opacity-[0.28] select-none"
        style={{
          transform: 'rotate(-18deg) scale(1.15) translateZ(0)',
          transformOrigin: 'center center',
        }}
      >
        {/* ROW 1 */}
        <div className="flex gap-6 animate-film-row-1 w-max">
          {[...FILM_ROW_1, ...FILM_ROW_1].map((item, idx) => (
            <FilmClipCard key={`r1-${idx}`} item={item} />
          ))}
        </div>

        {/* ROW 2 */}
        <div className="flex gap-6 animate-film-row-2 w-max ml-[-140px]">
          {[...FILM_ROW_2, ...FILM_ROW_2].map((item, idx) => (
            <FilmClipCard key={`r2-${idx}`} item={item} />
          ))}
        </div>

        {/* ROW 3 */}
        <div className="flex gap-6 animate-film-row-3 w-max ml-[-280px]">
          {[...FILM_ROW_3, ...FILM_ROW_3].map((item, idx) => (
            <FilmClipCard key={`r3-${idx}`} item={item} />
          ))}
        </div>
      </div>

      {/* 2. ATMOSPHERIC GRADIENTS & VIGNETTE OVERLAYS */}
      <div 
        className="absolute inset-0" 
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(2, 6, 23, 0.3) 0%, rgba(2, 6, 23, 0.7) 70%, rgba(2, 6, 23, 0.95) 100%)'
        }}
      />

      {/* Micro Grid Overlay for Texture */}
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.15) 1px, transparent 1px)`,
          backgroundSize: '48px 48px'
        }}
      />

      {/* Scoped CSS Keyframes for GPU-accelerated infinite continuous cinematic film scroll */}
      <style>{`
        @keyframes filmScroll1 {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        @keyframes filmScroll2 {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        @keyframes filmScroll3 {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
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
        @media (prefers-reduced-motion: reduce) {
          .animate-film-row-1,
          .animate-film-row-2,
          .animate-film-row-3 {
            animation: none;
          }
        }
      `}</style>

    </div>
  );
});
