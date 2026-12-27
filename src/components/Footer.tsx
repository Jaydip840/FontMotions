import React from 'react';
import { SPAView } from '../types/font';
import { ShieldCheck, Heart, Crown, Clapperboard, Palette, ArrowUpRight, ArrowUp } from 'lucide-react';

interface FooterProps {
  currentView: SPAView;
  onViewChange: (view: SPAView) => void;
  fontCount: number;
}

export const Footer: React.FC<FooterProps> = ({
  currentView,
  onViewChange,
  fontCount,
}) => {
  const handleNav = (view: SPAView) => {
    onViewChange(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 border-t border-slate-800/80 bg-slate-950 text-slate-400 font-sans text-xs">
      {/* Top Subtle Red Glow Accent */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-red-500/40 to-transparent pointer-events-none" />

      <div className="w-full px-4 sm:px-6 lg:px-[2cm] py-8 sm:py-12 lg:py-14 space-y-8 sm:space-y-10">
        
        {/* Main Footer Links Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          
          {/* Col 1: Brand & Bio */}
          <div className="space-y-3.5 sm:col-span-2 lg:col-span-1 lg:pr-4">
            <div 
              onClick={() => handleNav('catalog')}
              className="flex items-center gap-3 cursor-pointer inline-flex group select-none"
            >
              {/* Identical Rotating Cyber SVG Icon Badge matching Header */}
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-600 via-red-500 to-rose-400 p-[1.5px] shadow-lg shadow-red-600/30 shrink-0 group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center relative overflow-hidden">
                  <svg className="w-5 h-5 text-red-500 animate-spin-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 16C6 10 9 18 12 12C15 6 18 14 21 8" stroke="url(#cyber-grad-footer)" strokeWidth="2.2" />
                    <circle cx="12" cy="12" r="2.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.2" />
                    <defs>
                      <linearGradient id="cyber-grad-footer" x1="3" y1="12" x2="21" y2="12" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#ffffff" />
                        <stop offset="0.5" stopColor="#ef4444" />
                        <stop offset="1" stopColor="#f43f5e" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>

              {/* Exact Matching HOMOARAK Gradient FontMotions Title with Cascading Red Glowing Letters */}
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
            </div>

            <p className="text-slate-400 text-xs leading-relaxed max-w-md sm:max-w-none">
              Curated font library and After Effects text animation hub for video editors and creators. Test fonts live, download full families as ZIP, and master 2D &amp; 3D AE text animations.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-400 shadow-inner">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{fontCount.toLocaleString()} Fonts Ready</span>
              </div>
            </div>
          </div>

          {/* Col 2: Exploration & Tools */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
              Explore Tools
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button 
                  onClick={() => handleNav('catalog')}
                  className={`w-full text-left py-0.5 hover:text-white transition-colors flex items-center gap-1.5 ${currentView === 'catalog' ? 'text-red-400 font-semibold' : 'text-slate-400'}`}
                >
                  <span>All Fonts Catalog</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleNav('premium')}
                  className={`w-full text-left py-0.5 hover:text-white transition-colors flex items-center gap-1.5 ${currentView === 'premium' ? 'text-[#D4FF33] font-semibold' : 'text-slate-400'}`}
                >
                  <Crown className="w-3 h-3 text-[#D4FF33]/85 shrink-0" />
                  <span>Premium Fonts</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleNav('favorites')}
                  className={`w-full text-left py-0.5 hover:text-white transition-colors flex items-center gap-1.5 ${currentView === 'favorites' ? 'text-red-400 font-semibold' : 'text-slate-400'}`}
                >
                  <Heart className="w-3 h-3 text-red-400/80 shrink-0" />
                  <span>Favorite Collection</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleNav('animations')}
                  className={`w-full text-left py-0.5 hover:text-white transition-colors flex items-center gap-1.5 ${currentView === 'animations' ? 'text-red-400 font-semibold' : 'text-slate-400'}`}
                >
                  <Clapperboard className="w-3 h-3 text-red-400/80 shrink-0" />
                  <span>AE Text Animations</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleNav('colors')}
                  className={`w-full text-left py-0.5 hover:text-white transition-colors flex items-center gap-1.5 ${currentView === 'colors' ? 'text-red-400 font-semibold' : 'text-slate-400'}`}
                >
                  <Palette className="w-3 h-3 text-red-400/80 shrink-0" />
                  <span>Color Palettes</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Company & Information */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
              Resources
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button 
                  onClick={() => handleNav('about')}
                  className={`w-full text-left py-0.5 hover:text-white transition-colors flex items-center gap-1.5 ${currentView === 'about' ? 'text-red-400 font-semibold' : 'text-slate-400'}`}
                >
                  <span>About FontMotions</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleNav('faq')}
                  className={`w-full text-left py-0.5 hover:text-white transition-colors flex items-center gap-1.5 ${currentView === 'faq' ? 'text-red-400 font-semibold' : 'text-slate-400'}`}
                >
                  <span>Frequently Asked Questions (FAQ)</span>
                </button>
              </li>
              <li>
                <a 
                  href="https://github.com/Jaydip840" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full text-left py-0.5 hover:text-white transition-colors inline-flex items-center gap-1.5 text-slate-400 group"
                >
                  <span className="group-hover:text-red-400 transition-colors">GitHub Repository</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-500 group-hover:text-red-400 transition-colors" />
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal & Compliance */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
              Legal & Compliance
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button 
                  onClick={() => handleNav('policy')}
                  className={`w-full text-left py-0.5 hover:text-white transition-colors flex items-center gap-1.5 ${currentView === 'policy' ? 'text-red-400 font-semibold' : 'text-slate-400'}`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>DMCA Copyright Notice</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleNav('policy')}
                  className="w-full text-left py-0.5 hover:text-white transition-colors text-slate-400"
                >
                  <span>Terms of Service</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleNav('policy')}
                  className="w-full text-left py-0.5 hover:text-white transition-colors text-slate-400"
                >
                  <span>Privacy Policy (No Tracking)</span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleNav('policy')}
                  className="w-full text-left py-0.5 hover:text-white transition-colors text-slate-400"
                >
                  <span>SIL OFL & Font Licenses</span>
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Horizontal Bar */}
        <div className="pt-6 sm:pt-8 border-t border-slate-900/80 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-400 font-mono text-center md:text-left">
          
          {/* Copyright & Disclaimer */}
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
            <span>© {new Date().getFullYear()} FontMotions.</span>
            <span className="hidden sm:inline text-slate-700">•</span>
            <span className="text-slate-500 text-[10px] sm:text-[11px] max-w-sm sm:max-w-none">
              All fonts & trademarks belong 100% to their respective original creators & foundries.
            </span>
          </div>

          {/* Social Icons & Back to top */}
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center">
            {/* Cascading Red Liquid Water Social Buttons */}
            <div className="flex items-center gap-2">
              {/* GitHub */}
              <a
                href="https://github.com/Jaydip840"
                target="_blank"
                rel="noopener noreferrer"
                className="social-liquid-btn w-7 h-7 flex items-center justify-center cursor-pointer group"
                title="GitHub (@Jaydip840)"
              >
                <div className="liquid-water" style={{ animationDelay: '0s' }} />
                <svg className="w-3.5 h-3.5 fill-white relative z-10 drop-shadow" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://www.youtube.com/@motioneditsNFE"
                target="_blank"
                rel="noopener noreferrer"
                className="social-liquid-btn w-7 h-7 flex items-center justify-center cursor-pointer group"
                title="YouTube (@motioneditsNFE)"
              >
                <div className="liquid-water" style={{ animationDelay: '2s' }} />
                <svg className="w-3.5 h-3.5 fill-white relative z-10 drop-shadow" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/motionedits_840?utm_source=ig_web_button_share_sheet&igsi=ZDNlZDc0MzIxNw=="
                target="_blank"
                rel="noopener noreferrer"
                className="social-liquid-btn w-7 h-7 flex items-center justify-center cursor-pointer group"
                title="Instagram (@motionedits_840)"
              >
                <div className="liquid-water" style={{ animationDelay: '4s' }} />
                <svg className="w-3.5 h-3.5 fill-white relative z-10 drop-shadow" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
            </div>

            {/* Quick Links & Back to top button */}
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center text-slate-500">
              <button onClick={() => handleNav('policy')} className="hover:text-slate-300 transition-colors">
                DMCA Notice
              </button>
              <span>•</span>
              <button onClick={() => handleNav('policy')} className="hover:text-slate-300 transition-colors">
                Privacy
              </button>
              <span>•</span>
              <button onClick={() => handleNav('policy')} className="hover:text-slate-300 transition-colors">
                Terms
              </button>
              <span>•</span>
              <button 
                onClick={scrollToTop} 
                className="hover:text-white transition-colors inline-flex items-center gap-1 text-slate-400 group"
                title="Scroll back to top"
              >
                <span>Top</span>
                <ArrowUp className="w-3 h-3 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </footer>
  );
};
