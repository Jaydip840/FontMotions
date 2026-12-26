import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Memory flag so preloader runs ONCE per session
let initialSessionLoaded = false;

export const PagePreloader: React.FC = () => {
  const [loading, setLoading] = useState(!initialSessionLoaded);

  useEffect(() => {
    if (initialSessionLoaded) return;

    // Ultra-lightweight smooth 650ms load
    const timer = setTimeout(() => {
      initialSessionLoaded = true;
      setLoading(false);
    }, 650);

    return () => clearTimeout(timer);
  }, []);

  if (!loading) return null;

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ 
            opacity: 0,
            transition: { duration: 0.35, ease: 'easeOut' } 
          }}
          className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-4 overflow-hidden select-none will-change-[opacity]"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="flex flex-col items-center gap-4 relative z-10 text-center will-change-transform"
          >
            {/* ROTATING CYBER SVG ICON BADGE (GPU OPTIMIZED) */}
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-red-600 via-red-500 to-rose-400 p-[1.5px] shadow-xl shadow-red-600/30 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center relative overflow-hidden">
                <svg className="w-7 h-7 text-red-500 animate-spin-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 16C6 10 9 18 12 12C15 6 18 14 21 8" stroke="url(#cyber-grad-loader)" strokeWidth="2.2" />
                  <circle cx="12" cy="12" r="2.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.2" />
                  <defs>
                    <linearGradient id="cyber-grad-loader" x1="3" y1="12" x2="21" y2="12" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#ffffff" />
                      <stop offset="0.5" stopColor="#ef4444" />
                      <stop offset="1" stopColor="#f43f5e" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>

            {/* Brand Title in HOMOARAK Font with Cascading Red Glowing Letters */}
            <div className="space-y-1.5">
              <div className="text-3xl tracking-wide flex items-center justify-center select-none" style={{ fontFamily: 'Homoarak, sans-serif' }}>
                {'FontMotions'.split('').map((char, index) => (
                  <span
                    key={index}
                    className="logo-letter-wave font-bold"
                    style={{ animationDelay: `${index * 0.18}s` }}
                  >
                    {char}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-slate-400 font-mono tracking-wider">
                Loading typography catalog...
              </p>
            </div>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
