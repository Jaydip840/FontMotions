import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

interface ScrollNavigationButtonsProps {
  isModalOpen?: boolean;
}

export const ScrollNavigationButtons: React.FC<ScrollNavigationButtonsProps> = ({ isModalOpen = false }) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentProgress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, currentProgress)));
      }

      if (window.scrollY > 150) {
        setShowButton(true);
      } else {
        setShowButton(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Perimeter of rounded rect (x=2.5, y=2.5, width=47, height=47, rx=13): 4*(47-26) + 2*pi*13 ≈ 166
  const perimeter = 166;
  const strokeDashoffset = perimeter - (perimeter * scrollProgress) / 100;

  return (
    <AnimatePresence>
      {showButton && !isModalOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.7, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.7, y: 20 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 gpu-smooth"
        >
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            onClick={scrollToTop}
            className="relative w-14 h-14 sm:w-[52px] sm:h-[52px] rounded-2xl bg-slate-950/95 border border-slate-800/90 shadow-2xl flex items-center justify-center group transition-colors duration-200 cursor-pointer"
            aria-label="Scroll to top"
          >
            {/* SVG Dynamic Rounded Square Progress Ring */}
            <svg
              viewBox="0 0 52 52"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <rect
                x="2.5"
                y="2.5"
                width="47"
                height="47"
                rx="13"
                className="stroke-slate-800/80"
                strokeWidth="2.5"
                fill="transparent"
              />
              <rect
                x="2.5"
                y="2.5"
                width="47"
                height="47"
                rx="13"
                className="stroke-red-600 transition-all duration-150 ease-out"
                strokeWidth="2.5"
                strokeDasharray={perimeter}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>

            {/* Inner Red Glowing Rounded Square Box with Arrow Icon */}
            <div className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-red-600 group-hover:bg-red-500 text-white flex items-center justify-center shadow-md shadow-red-600/40 transition-colors duration-200 z-10">
              <ArrowUp className="w-5 h-5 sm:w-4 sm:h-4 group-hover:-translate-y-0.5 transition-transform duration-200" />
            </div>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
