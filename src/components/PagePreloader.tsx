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
            {/* FontMotions Brushed-Steel FM Claw Logo (GPU OPTIMIZED) */}
            <div className="w-20 h-20 rounded-2xl bg-slate-950 border border-red-500/40 shadow-[0_0_28px_rgba(239,68,68,0.35)] shrink-0 flex items-center justify-center p-1 overflow-hidden">
              <img
                src="/fm-logo.png"
                alt="FontMotions FM Logo"
                className="w-full h-full object-contain drop-shadow-[0_4px_12px_rgba(239,68,68,0.5)] animate-pulse"
                draggable={false}
              />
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
