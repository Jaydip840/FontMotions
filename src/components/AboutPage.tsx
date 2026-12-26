import React from 'react';
import { motion } from 'framer-motion';
import { 
  Info,
  FolderOpen, 
  Zap, 
  ShieldCheck, 
  Clapperboard, 
  Terminal, 
  Globe2, 
  Cpu, 
  Heart, 
  Download,
  ArrowRight,
  HelpCircle,
  FileText
} from 'lucide-react';
import { SPAView } from '../types/font';

interface AboutPageProps {
  onNavigate: (view: SPAView) => void;
  fontCount: number;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate, fontCount }) => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-[2cm] py-8 sm:py-12 space-y-12 sm:space-y-16">
      
      {/* 1. HERO SECTION */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center space-y-3.5 max-w-3xl mx-auto"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/40 border border-red-500/30 text-xs font-mono font-bold text-red-300 uppercase tracking-widest shadow-sm">
          <Info className="w-3.5 h-3.5 text-red-400" />
          <span>About Us</span>
        </div>

        <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-black tracking-wide uppercase text-white leading-tight font-sans">
          ABOUT <span className="bg-gradient-to-r from-white via-red-300 to-red-500 bg-clip-text text-transparent">FONTMOTIONS</span>
        </h1>

        <p className="text-sm sm:text-base text-slate-300 font-sans leading-relaxed max-w-2xl mx-auto">
          FontMotions is a fast, creator-focused typography library and After Effects text animation hub built for video editors, motion designers, and digital creators worldwide.
        </p>
      </motion.div>

      {/* 2. STATS OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Curated Web Fonts', value: `${fontCount.toLocaleString()}+`, sub: 'Grouped by Family' },
          { label: 'AE Animations', value: '150', sub: '2D • 3D • Counters • Cards' },
          { label: 'Family ZIP Downloads', value: '1-Click', sub: 'Sub-Categories Included' },
          { label: 'Preview Latency', value: '< 1ms', sub: 'Instant Local Canvas' }
        ].map((stat, i) => (
          <div key={i} className="p-4 sm:p-5 rounded-2xl bg-slate-950/95 border border-slate-700/50 flex flex-col justify-between shadow-xl">
            <div className="text-2xl sm:text-3xl font-black font-mono text-white mb-1">{stat.value}</div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-slate-200">{stat.label}</div>
              <div className="text-[10px] sm:text-xs text-slate-400 font-mono mt-0.5">{stat.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* 3. OUR MISSION & CURATION DISCLAIMER */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-950/95 border border-slate-700/50 relative overflow-hidden space-y-6 shadow-2xl">
        <div className="h-1 w-full absolute top-0 left-0 bg-gradient-to-r from-red-600 via-rose-500 to-amber-500" />
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600/10 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
            <Globe2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white">Our Mission & Curation Philosophy</h2>
            <p className="text-xs text-slate-400 font-mono">Curating the web's best open typography</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-300 leading-relaxed">
          <p>
            Great edits and designs depend on great typography. Yet finding clean font families, downloading every weight and sub-variant together, and learning how to animate them in After Effects has often been scattered across slow websites and cluttered downloads.
          </p>
          <p>
            We built FontMotions as an all-in-one playground for creators. Browse organized same-name font families with nested sub-categories, download entire families as clean ZIP archives in one click, and explore 150 live 2D, 3D, counter &amp; card After Effects animations with expressions and step-by-step guides.
          </p>
        </div>

        {/* PROMINENT AUTHORSHIP & COPYRIGHT CREDITS DISCLAIMER */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/60 border border-red-500/40 space-y-2">
          <div className="flex items-center gap-2 text-red-400 font-bold text-xs sm:text-sm font-mono uppercase tracking-wider">
            <Heart className="w-4 h-4 text-red-500 fill-red-500/20" />
            <span>100% Credits to Original Font Authors & Type Foundries</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">Please Note:</strong> The fonts indexed on FontMotions are <strong>NOT authored or owned by FontMotions</strong>. All fonts were designed and created by independent typographers, type foundries, and open-source contributors worldwide. We celebrate their incredible artistry by providing an interactive catalog to showcase their work under their original permissive licenses (SIL OFL, MIT, Apache 2.0, Freeware). All copyrights, trademarks, and intellectual property rights remain 100% with their original authors.
          </p>
        </div>
      </div>

      {/* 4. CORE FEATURES GRID */}
      <div className="space-y-6">
        <div className="text-center sm:text-left space-y-1">
          <h2 className="text-2xl font-bold text-white">What Makes FontMotions Different</h2>
          <p className="text-sm text-slate-400">Built for video editors, motion designers, and fast typography workflows</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          
          <div className="p-5 sm:p-6 rounded-2xl bg-slate-950/95 border border-slate-700/50 space-y-3 hover:border-red-500/40 transition-all shadow-xl">
            <div className="w-9 h-9 rounded-xl bg-red-600/10 text-red-400 border border-red-500/20 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Zero-Latency Live Preview</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Type custom preview text, tweak font sizes, letter-spacing, alignment, colors, and glow effects, and see fonts update simultaneously in real time.
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-3 hover:border-slate-700 transition-all">
            <div className="w-9 h-9 rounded-xl bg-red-600/10 text-red-400 border border-red-500/20 flex items-center justify-center">
              <FolderOpen className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Smart Family &amp; Sub-Categories</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Same-name fonts are grouped into clean family categories with nested sub-categories (like <code className="text-red-300">Gobold CUTS</code> or <code className="text-red-300">Gobold High</code>) and a searchable dropdown.
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-3 hover:border-slate-700 transition-all">
            <div className="w-9 h-9 rounded-xl bg-red-600/10 text-red-400 border border-red-500/20 flex items-center justify-center">
              <Download className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">1-Click Family .ZIP Download</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Download individual fonts or grab an entire font family (or specific sub-category) neatly organized into subfolders inside a single <code className="text-red-300">.ZIP</code> file.
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-3 hover:border-slate-700 transition-all">
            <div className="w-9 h-9 rounded-xl bg-red-600/10 text-red-400 border border-red-500/20 flex items-center justify-center">
              <Clapperboard className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">150 Live AE Animations</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Explore 54 2D, 26 solid extruded 3D, 20 dedicated counter, and 50 smooth loop, scroll &amp; UI card animations with exact settings, detailed English step-by-step guides, and copyable AE expressions.
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-3 hover:border-slate-700 transition-all">
            <div className="w-9 h-9 rounded-xl bg-red-600/10 text-red-400 border border-red-500/20 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Deep Character Glyph Map</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Inspect uppercase, lowercase, punctuation, numbers, and special symbols before downloading, ensuring the font fits your language and design needs.
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-3 hover:border-slate-700 transition-all">
            <div className="w-9 h-9 rounded-xl bg-red-600/10 text-red-400 border border-red-500/20 flex items-center justify-center">
              <Terminal className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Zero Tracking &amp; Privacy First</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              FontMotions does not track your keystrokes, sell your data, or serve intrusive ads. Your saved bookmarks live securely inside your browser.
            </p>
          </div>

        </div>
      </div>

      {/* 5. CALL TO ACTION NAVIGATION CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        <div 
          onClick={() => onNavigate('faq')}
          className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-red-500/40 cursor-pointer transition-all duration-200 group flex items-center justify-between"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-300 group-hover:text-red-400 group-hover:bg-red-500/10 flex items-center justify-center transition-colors">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-red-400 transition-colors">Frequently Asked Questions</h3>
              <p className="text-xs text-slate-400">Licensing, family ZIP downloads, AE animations &amp; usage</p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-red-400 group-hover:translate-x-1 transition-all" />
        </div>

        <div 
          onClick={() => onNavigate('policy')}
          className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-red-500/40 cursor-pointer transition-all duration-200 group flex items-center justify-between"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-300 group-hover:text-red-400 group-hover:bg-red-500/10 flex items-center justify-center transition-colors">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white group-hover:text-red-400 transition-colors">DMCA & Legal Policies</h3>
              <p className="text-xs text-slate-400">Copyright, DMCA notice, Privacy & Terms of Service</p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-red-400 group-hover:translate-x-1 transition-all" />
        </div>

      </div>

      {/* 6. BOTTOM CTA */}
      <div className="text-center py-8 border-t border-slate-800/80 space-y-4">
        <h3 className="text-xl font-bold text-white">Ready to elevate your typography?</h3>
        <button
          onClick={() => {
            onNavigate('catalog');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 active:scale-95 text-white font-bold text-sm font-mono transition-all duration-200 shadow-xl shadow-red-600/30 inline-flex items-center gap-2"
        >
          <span>Explore All {fontCount.toLocaleString()} Fonts</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
