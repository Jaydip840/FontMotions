import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HelpCircle, 
  Search, 
  ChevronDown, 
  ShieldCheck, 
  Copy, 
  Check,
  ArrowRight,
  Mail,
  MessageSquare,
  Clock,
  Send
} from 'lucide-react';
import { SPAView } from '../types/font';

interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  codeSnippet?: string;
}

const FAQ_DATA: FAQItem[] = [
  // Licensing & Commercial Use
  {
    id: 'lic-0',
    category: 'Licensing & Commercial Use',
    question: 'Did FontMotions create these fonts, and who owns the copyright?',
    answer: 'No. FontMotions did not create these fonts and does not own them. All fonts showcased in this catalog were designed and authored by talented independent typographers, type foundries, and open-source creators worldwide. We have browsed, hand-curated, and indexed these open fonts into an interactive testing catalog. Full copyright and intellectual property rights remain 100% with the original font authors.'
  },
  {
    id: 'lic-1',
    category: 'Licensing & Commercial Use',
    question: 'Are all fonts on FontMotions completely free for commercial use?',
    answer: 'Yes. All fonts curated in the FontMotions directory are distributed under permissive open licenses such as the SIL Open Font License (OFL), Apache License 2.0, MIT, or verified 100% Free / Public Domain agreements. You can freely use them in commercial websites, client projects, logos, print materials, software, and mobile apps.'
  },
  {
    id: 'lic-2',
    category: 'Licensing & Commercial Use',
    question: 'Do I need to pay any attribution fee or royalties to font authors?',
    answer: 'No royalties or fees are required. While giving attribution or linking to the font author is polite and encouraged when using SIL OFL fonts, you are not charged any licensing fee.'
  },
  {
    id: 'lic-3',
    category: 'Licensing & Commercial Use',
    question: 'Can I bundle these fonts inside a commercial SaaS or mobile application?',
    answer: 'Yes. Open-source fonts (like SIL OFL, MIT, Apache 2.0) explicitly allow embedding in software, mobile apps (iOS/Android), and digital products as long as you do not sell the raw font files by themselves as a standalone product.'
  },

  // Fonts & Installation
  {
    id: 'font-1',
    category: 'Fonts & Formats',
    question: 'What is the difference between TTF and OTF fonts?',
    answer: 'Both TTF (TrueType) and OTF (OpenType) work smoothly in After Effects, Premiere Pro, Photoshop, Canva, and all Windows/Mac apps. OTF often includes extra alternate characters and ligatures, while TTF is universally supported everywhere — both are ready to install and use right away.'
  },
  {
    id: 'font-2',
    category: 'Fonts & Formats',
    question: 'How do I install a downloaded font or family ZIP on Windows/Mac?',
    answer: 'First extract the downloaded .ZIP file (right-click → Extract All on Windows, or double-click on Mac). Then select the .TTF or .OTF files, right-click and choose "Install" / "Install for all users" (Windows) or double-click → "Install Font" (Mac). Restart After Effects if it is already open so the new font appears.'
  },
  {
    id: 'font-3',
    category: 'Fonts & Formats',
    question: 'How do I download an entire font family or sub-category at once?',
    answer: 'Select any font family from the searchable "Category" dropdown (for example, Gobold or Anabelle). Click the "Download Family (N) .ZIP" button in the toolbar or section header to download every font in one organized ZIP archive. Families with sub-categories (like Gobold CUTS, Gobold High, Gobold Hollow) also include subfolders inside the ZIP and individual "ZIP (N)" buttons.'
  },
  {
    id: 'font-4',
    category: 'Fonts & Formats',
    question: 'How are font categories and sub-categories organized on FontMotions?',
    answer: 'In "All Categories" view, all fonts display cleanly in a grid so you can browse fast. When you pick a specific family from the Category dropdown, same-name variants are grouped into that family section — and families with distinct sub-styles automatically show a "Sub:" dropdown and nested sub-category sections.'
  },

  // Studio Features
  {
    id: 'feat-2',
    category: 'Studio & Testing Features',
    question: 'How does FontMotions achieve instant live preview across 1,900+ fonts?',
    answer: 'FontMotions loads font files directly in your browser on demand so you can adjust preview text, font size, letter-spacing, line-height, alignment, colors, and glow effects instantaneously.'
  },
  {
    id: 'feat-3',
    category: 'Studio & Testing Features',
    question: 'Where are my bookmarked fonts stored?',
    answer: 'Your bookmarked fonts are stored locally in your browser’s localStorage. No user accounts, tracking cookies, or remote servers are used — keeping your saved collection 100% private.'
  },
  {
    id: 'feat-4',
    category: 'Studio & Testing Features',
    question: 'How do I inspect full glyphs and special language characters?',
    answer: 'Click the "Glyphs" (Eye icon) button on any font card in the catalog. This opens a modal displaying the character map including uppercase, lowercase, numbers, punctuation, and symbols.'
  },

  // After Effects Animations
  {
    id: 'ae-1',
    category: 'AE Text Animations',
    question: 'What is inside the AE Animations section?',
    answer: 'The AE Animations page showcases 136 live After Effects animations split into 4 dedicated sections — 54 2D text styles, 26 solid extruded 3D styles, 20 Counters & Numbers animations with expressions, and 36 Card & UI animations (including 5-Card Depth Focus Scroll, 3D Ring Carousel Motion, Curved Arc Gallery, Vertical Reel Feed, 3D Tilted Marquee Wall, Z-Depth Tunnel Scroll, Documentary Evidence, Apple Spec Card, Luxury Gold Foil, Music Now-Playing, Quote Post, VS Comparison, and Command-K Search). Click any card for exact AE settings, detailed English instructions, and copyable expressions.'
  },
  {
    id: 'ae-2',
    category: 'AE Text Animations',
    question: 'How do I use the After Effects expressions shown in the tutorials?',
    answer: 'Open any animation marked with the "Expr" badge, click "Copy Expression", then in After Effects Alt+Click (Option+Click on Mac) the stopwatch icon of the target property (e.g. Scale, Opacity, Position, Rotation, or Expression Selector → Amount) and paste the code.'
  },
  {
    id: 'ae-3',
    category: 'AE Text Animations',
    question: 'Which After Effects version or plugins do I need for 3D text animations?',
    answer: 'Most 2D and Per-Character 3D animations work with built-in After Effects features (no plugins needed). For thick extruded solid 3D text animations, switch Composition Settings (Ctrl+K) → 3D Renderer to "Cinema 4D" (built into After Effects), or optionally use Element 3D for heavy metallic reflections.'
  },

  // Submissions & DMCA
  {
    id: 'dmca-1',
    category: 'Copyright & Submissions',
    question: 'How can I report a copyright infringement or request a font takedown?',
    answer: 'We strictly respect intellectual property rights. If you are a font designer or copyright holder and believe a font has been included without authorization, please visit our DMCA & Legal Policy page to submit an expedited takedown notice.'
  },
  {
    id: 'dmca-2',
    category: 'Copyright & Submissions',
    question: 'Can I submit my own open-source font to be featured on FontMotions?',
    answer: 'Yes! We actively support independent typographers and type foundries. Ensure your font has a clear open-source license (OFL / Apache / MIT) and submit your repository or font files to our curation team.'
  }
];

const CATEGORIES = [
  'All',
  'Licensing & Commercial Use',
  'Fonts & Formats',
  'AE Text Animations',
  'Studio & Testing Features',
  'Copyright & Submissions'
];

interface FAQPageProps {
  onNavigate: (view: SPAView) => void;
}

export const FAQPage: React.FC<FAQPageProps> = ({ onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIds, setOpenIds] = useState<string[]>(['font-2', 'ae-1']);
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);

  const toggleOpen = (id: string) => {
    setOpenIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedSnippet(id);
    setTimeout(() => setCopiedSnippet(null), 1800);
  };

  const filteredFaqs = useMemo(() => {
    return FAQ_DATA.filter(item => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-[2cm] py-8 sm:py-12 space-y-8 sm:space-y-10">
      
      {/* 1. HEADER */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center space-y-3 max-w-xl mx-auto"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/40 border border-red-500/30 text-xs font-mono font-bold text-red-300 uppercase tracking-widest shadow-sm">
          <HelpCircle className="w-3.5 h-3.5 text-red-400" />
          <span>FAQ & Help</span>
        </div>

        <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-black tracking-wide uppercase text-white leading-tight font-sans">
          CURATED <span className="bg-gradient-to-r from-white via-red-300 to-red-500 bg-clip-text text-transparent">ANSWERS</span>
        </h1>

        <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
          Answers to common questions about font families, ZIP downloads, AE text animations, licensing, and usage.
        </p>
      </motion.div>

      {/* 2. SEARCH BAR */}
      <div className="relative">
        <div className="relative flex items-center bg-slate-950/95 border border-slate-700/50 focus-within:border-red-500/60 rounded-2xl p-2 shadow-xl transition-all">
          <Search className="w-5 h-5 text-slate-400 ml-3 mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions (e.g., ZIP, After Effects, license, expression)..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none font-sans"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="px-2 py-1 rounded-lg text-xs font-mono text-slate-400 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* 3. CATEGORY PILLS */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 shrink-0 ${
              selectedCategory === cat
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-slate-950/95 text-slate-400 hover:text-white border border-slate-800/80 hover:border-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 4. FAQ ACCORDION LIST */}
      <div className="space-y-3">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq) => {
            const isOpen = openIds.includes(faq.id);
            return (
              <motion.div
                key={faq.id}
                layout
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? 'bg-slate-950/95 border-red-500/40 shadow-xl'
                    : 'bg-slate-950/95 border-slate-700/50 hover:border-slate-600 shadow-md'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleOpen(faq.id)}
                  className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 select-none cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xs font-mono font-bold text-red-400 pt-0.5 shrink-0">Q.</span>
                    <span className="text-sm sm:text-base font-bold text-white leading-snug">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-red-400' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-slate-800/60 text-xs sm:text-sm text-slate-300 leading-relaxed space-y-3">
                        <p>{faq.answer}</p>

                        {faq.codeSnippet && (
                          <div className="relative mt-2 rounded-xl bg-slate-950/80 border border-slate-800/90 p-3.5 font-mono text-xs text-slate-200 overflow-x-auto">
                            <button
                              onClick={() => handleCopy(faq.codeSnippet!, faq.id)}
                              className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-mono text-slate-300 flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                            >
                              {copiedSnippet === faq.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-400 font-bold">Copied!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3 text-slate-400" />
                                  <span>Copy Code</span>
                                </>
                              )}
                            </button>
                            <pre className="pr-16 text-slate-200">
                              <code>{faq.codeSnippet}</code>
                            </pre>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })
        ) : (
          <div className="text-center py-12 bg-slate-950/95 rounded-2xl border border-slate-800 p-6">
            <p className="text-sm text-slate-400 mb-3">No matching questions found for "{searchQuery}".</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold"
            >
              Reset Search & Filters
            </button>
          </div>
        )}
      </div>

      {/* 5. STILL HAVE QUESTIONS? SUPPORT & INQUIRY SECTION */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-950/95 border border-slate-700/50 space-y-6 relative overflow-hidden shadow-2xl">
        <div className="h-1 w-full absolute top-0 left-0 bg-gradient-to-r from-red-600 via-rose-500 to-amber-500" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-xs font-mono font-bold text-red-400 uppercase">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Still Have Questions?</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black uppercase text-white tracking-wide">
              Can't Find What You're Looking For?
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
              Have a specific licensing inquiry, need technical font integration assistance, or want to submit your font to FontMotions? We're here to help!
            </p>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-400 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 shrink-0 self-start sm:self-center">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Reply Time: &lt; 24 Hours</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <a
            href="mailto:support@fontmotions.com?subject=Font%20Support%20Query%20on%20FontMotions"
            className="p-4 rounded-2xl bg-red-600 hover:bg-red-500 active:scale-95 text-white transition-all duration-200 flex items-center justify-between shadow-lg shadow-red-600/25 group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                <Mail className="w-4 h-4 text-white" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold font-mono">Email Direct Support</div>
                <div className="text-[11px] text-red-100">support@fontmotions.com</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
          </a>

          <a
            href="mailto:hello@fontmotions.com?subject=Font%20Submission%20or%20General%20Inquiry"
            className="p-4 rounded-2xl bg-slate-950 hover:bg-slate-800/80 active:scale-95 border border-slate-800 hover:border-slate-700 text-slate-200 transition-all duration-200 flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                <Send className="w-4 h-4 text-red-400" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold font-mono text-white">Submit a Font / Inquiry</div>
                <div className="text-[11px] text-slate-400">hello@fontmotions.com</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:translate-x-1 transition-all" />
          </a>
        </div>
      </div>

      {/* 6. DMCA & LEGAL POLICY CALLOUT */}
      <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/90 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-sm font-bold text-white flex items-center justify-center sm:justify-start gap-2">
            <ShieldCheck className="w-4 h-4 text-red-400" />
            Looking for copyright, licensing or DMCA information?
          </h3>
          <p className="text-xs text-slate-400">Read our verified licensing guidelines, copyright policies, and DMCA takedown procedures.</p>
        </div>

        <button
          onClick={() => {
            onNavigate('policy');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 text-xs font-mono font-semibold transition-all flex items-center gap-1.5 shrink-0 active:scale-95"
        >
          <span>View Policy & DMCA</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>

    </div>
  );
};
