import React, { useState, useEffect, useMemo } from 'react';
import { FontItem } from '../types/font';
import { Code2, Check, Download, Layers, BookOpen, Sparkles, ArrowLeft, Copy, FileCode } from 'lucide-react';
import { CustomDropdown, DropdownOption } from './CustomDropdown';
import { loadFontFace, formatFileSize } from '../utils/fontLoader';

interface ExportModalProps {
  fonts: FontItem[];
  selectedFont?: FontItem;
  onClose?: () => void;
  onSelectFont?: (font: FontItem) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  fonts = [],
  selectedFont: initialFont,
  onClose,
  onSelectFont
}) => {
  const fallbackFont: FontItem = useMemo(() => fonts[0] || {
    id: 'default-font',
    name: 'Standard Font',
    fileName: 'standard.ttf',
    format: 'ttf',
    category: 'Display & Headline',
    tags: [],
    weight: 400,
    style: 'normal',
    sizeBytes: 45000,
    url: '/fonts/standard.ttf'
  }, [fonts]);

  const [currentFont, setCurrentFont] = useState<FontItem>(() => initialFont || fallbackFont);
  const [activeTab, setActiveTab] = useState<'css' | 'tailwind' | 'html' | 'react'>('css');
  const [copied, setCopied] = useState<boolean>(false);
  const [fontLoaded, setFontLoaded] = useState<boolean>(false);
  const [fontFamily, setFontFamily] = useState<string>('');

  const activeFont = currentFont || initialFont || fallbackFont;

  // Sync currentFont when selectedFont prop changes
  useEffect(() => {
    if (initialFont) {
      setCurrentFont(initialFont);
    } else if (fonts.length > 0) {
      setCurrentFont(prev => {
        if (!prev || !fonts.some(f => f.id === prev.id)) {
          return fonts[0];
        }
        return prev;
      });
    }
  }, [initialFont, fonts]);

  // Load font face for live preview
  useEffect(() => {
    if (activeFont && activeFont.url) {
      try {
        const family = loadFontFace(activeFont);
        setFontFamily(family);
        setFontLoaded(true);
      } catch (e) {
        console.error('Failed to load font face', e);
        setFontLoaded(true);
      }
    }
  }, [activeFont]);

  const fontOptions: DropdownOption[] = useMemo(() => {
    return fonts.map(f => ({
      value: f.id,
      label: f.name,
      sublabel: `${f.category} (.${f.format})`
    }));
  }, [fonts]);

  const fontFaceCSS = `@font-face {
  font-family: '${activeFont.name}';
  src: url('${activeFont.url}') format('${activeFont.format}');
  font-weight: ${activeFont.weight || 400};
  font-style: ${activeFont.style || 'normal'};
  font-display: swap;
}`;

  const tailwindSnippet = `// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        '${(activeFont.name || 'custom').toLowerCase().replace(/[^a-z0-9]/g, '-')}': ['"${activeFont.name}"', 'sans-serif'],
      },
    },
  },
};`;

  const htmlSnippet = `<!-- 1. Preload Font File in <head> -->
<link rel="preload" href="${activeFont.url}" as="font" type="font/${activeFont.format}" crossorigin>

<!-- 2. Declare @font-face and helper class in <style> -->
<style>
  ${fontFaceCSS}

  .font-${(activeFont.name || 'custom').toLowerCase().replace(/[^a-z0-9]/g, '-')} {
    font-family: '${activeFont.name}', sans-serif;
  }
</style>

<!-- 3. Usage in HTML element -->
<h1 class="font-${(activeFont.name || 'custom').toLowerCase().replace(/[^a-z0-9]/g, '-')}">
  FontMotions
</h1>`;

  const reactSnippet = `// React / Next.js Component
// 1. In your global CSS (App.css or globals.css):
/*
${fontFaceCSS}
*/

// 2. In your React component:
import React from 'react';

export default function MyHeading() {
  return (
    <h1 style={{ fontFamily: "'${activeFont.name}', sans-serif" }}>
      FontMotions
    </h1>
  );
}`;

  const getActiveSnippet = () => {
    switch (activeTab) {
      case 'css': return fontFaceCSS;
      case 'tailwind': return tailwindSnippet;
      case 'html': return htmlSnippet;
      case 'react': return reactSnippet;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getActiveSnippet());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFontChange = (val: string) => {
    const found = fonts.find(f => f.id === val);
    if (found) {
      setCurrentFont(found);
      if (onSelectFont) onSelectFont(found);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fadeIn min-h-[75vh]">
      
      {/* Main Glass Card Container */}
      <div className="rounded-3xl border border-slate-700/50 shadow-2xl p-5 sm:p-8 space-y-6 bg-slate-950/40 backdrop-blur-md">
        
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
          
          {/* Title & Description */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-red-600/10 text-red-500 border border-red-500/20 flex items-center justify-center shrink-0 shadow-md shadow-red-600/10">
              <Code2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-bold text-white font-mono">
                  Get Code & Embed Studio
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-red-600/20 text-red-400 border border-red-500/30">
                  {fonts.length} Fonts
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Generate ready-to-use CSS, Tailwind, HTML, and React embed snippets for <strong className="text-white">{activeFont.name}</strong>
              </p>
            </div>
          </div>

          {/* Target Font Dropdown & Back Button */}
          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <div className="w-full md:w-auto md:min-w-[280px]">
              <CustomDropdown
                labelPrefix="Target Font:"
                options={fontOptions}
                value={activeFont.id}
                onChange={handleFontChange}
                searchable={true}
                className="w-full"
              />
            </div>

            {onClose && (
              <button
                onClick={onClose}
                className="hidden sm:flex px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold font-mono items-center gap-1.5 transition-all active:scale-95 shrink-0 shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-red-400" />
                <span>Catalog</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Font Sample Preview Showcase Card */}
        <div className="rounded-2xl sm:rounded-3xl bg-slate-950/35 border border-slate-700/50 p-5 sm:p-7 space-y-4 shadow-2xl overflow-hidden backdrop-blur-md">
          
          {/* Top Label & Font Details Meta Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-red-600/15 text-red-400 border border-red-500/25">
                <Sparkles className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                Typography Preview
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
              <span className="px-2.5 py-0.5 rounded-lg bg-red-600/20 text-red-400 border border-red-500/30 font-bold uppercase text-[11px]">
                .{activeFont.format}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-slate-950/70 text-slate-300 border border-slate-800 text-[11px]">
                {activeFont.category}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-slate-950/70 text-slate-400 border border-slate-800 text-[11px]">
                {formatFileSize(activeFont.sizeBytes)}
              </span>
            </div>
          </div>

          {/* Main Large Font Display Box */}
          <div className="py-7 px-5 rounded-2xl bg-slate-950/20 border border-slate-800/50 flex flex-col items-center justify-center text-center space-y-3 shadow-inner min-h-[140px] backdrop-blur-sm">
            <div
              className="text-3xl sm:text-5xl font-bold text-white tracking-wide break-words max-w-full transition-all select-none"
              style={{
                fontFamily: fontFamily ? `"${fontFamily}", "${activeFont.name}", sans-serif` : `"${activeFont.name}", sans-serif`,
                textShadow: '0 0 20px rgba(239, 68, 68, 0.4)',
                lineHeight: 1.2
              }}
            >
              FontMotions
            </div>

            <div
              className="text-xs sm:text-sm text-slate-400 tracking-widest break-words max-w-full transition-all select-none opacity-80 pt-1"
              style={{
                fontFamily: fontFamily ? `"${fontFamily}", "${activeFont.name}", sans-serif` : `"${activeFont.name}", sans-serif`
              }}
            >
              ABCDEFGHIJKLMNOPQRSTUVWXYZ • abcdefghijklmnopqrstuvwxyz • 0123456789
            </div>
          </div>
        </div>

        {/* Code Generator Section */}
        <div className="space-y-3 pt-2">
          
          {/* Tabs Navigation */}
          <div className="flex items-center gap-1.5 border-b border-slate-800/80 pb-3 overflow-x-auto scrollbar-none">
            {[
              { id: 'css', label: '@font-face CSS', badge: 'Global CSS' },
              { id: 'tailwind', label: 'Tailwind CSS', badge: 'tailwind.config' },
              { id: 'html', label: 'HTML Link & Embed', badge: '<head> / <style>' },
              { id: 'react', label: 'React / Next.js', badge: 'Component' },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl font-mono text-xs font-semibold flex items-center gap-2 transition-all shrink-0 active:scale-95 cursor-pointer ${
                    isActive
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/25 border border-red-500/50 font-bold'
                      : 'bg-slate-950/40 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`px-1.5 py-0.2 text-[10px] rounded-md ${
                    isActive ? 'bg-red-950/50 text-red-200' : 'bg-slate-900 text-slate-500'
                  }`}>
                    {tab.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Code Block */}
          <div className="relative rounded-2xl bg-slate-950/40 border border-slate-700/50 overflow-hidden shadow-2xl backdrop-blur-md">
            
            {/* Code Block Header */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/50 border-b border-slate-800 text-xs font-mono text-slate-400">
              <div className="flex items-center gap-2">
                <FileCode className="w-3.5 h-3.5 text-red-500" />
                <span>
                  {activeTab === 'css' && 'styles.css'}
                  {activeTab === 'tailwind' && 'tailwind.config.js'}
                  {activeTab === 'html' && 'index.html'}
                  {activeTab === 'react' && 'TypographyHeading.tsx'}
                </span>
              </div>

              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-red-600 text-slate-200 hover:text-white transition-all text-xs font-mono active:scale-95 shadow-sm cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-bold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-red-400" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
            </div>

            {/* Code Snippet */}
            <pre className="p-4 sm:p-5 text-xs sm:text-sm font-mono text-slate-200 overflow-x-auto leading-relaxed scrollbar-none selection:bg-red-600 selection:text-white">
              <code>{getActiveSnippet()}</code>
            </pre>
          </div>

        </div>

        {/* 3-Step Guide */}
        <div className="rounded-2xl bg-slate-950/30 border border-slate-700/50 p-4 space-y-3.5 backdrop-blur-md">
          <h3 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-red-500 shrink-0" /> Quick 3-Step Setup Guide
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            {/* Step 1 */}
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/80 space-y-1.5 flex flex-col justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-red-600/20 border border-red-500/30 text-red-400 font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
                  1
                </div>
                <h4 className="text-xs font-bold text-white font-mono">Download Font File</h4>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Download <strong className="text-white">.{activeFont.format}</strong> and save it inside your project's <code className="text-red-400 bg-slate-900 px-1 py-0.5 rounded font-mono text-[10px]">/fonts</code> folder.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1.5 flex flex-col justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
                  2
                </div>
                <h4 className="text-xs font-bold text-white font-mono">Paste Code</h4>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Copy the <code className="text-amber-400 bg-slate-900 px-1 py-0.5 rounded font-mono text-[10px]">@font-face</code> snippet above and paste it in your stylesheet.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1.5 flex flex-col justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
                  3
                </div>
                <h4 className="text-xs font-bold text-white font-mono">Apply Style</h4>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Apply in CSS: <code className="text-emerald-400 bg-slate-900 px-1 py-0.5 rounded font-mono text-[10px]">font-family: '{activeFont.name}', sans-serif;</code>
              </p>
            </div>

          </div>
        </div>

        {/* Action Footer Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
            <Layers className="w-4 h-4 text-red-500 shrink-0" />
            <span>Format: <span className="text-white font-bold uppercase font-mono">.{activeFont.format}</span></span>
            <span className="text-slate-600">•</span>
            <span>Category: <span className="text-slate-300 font-mono">{activeFont.category}</span></span>
            <span className="text-slate-600">•</span>
            <span>Size: <span className="text-slate-400 font-mono">{formatFileSize(activeFont.sizeBytes)}</span></span>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 w-full sm:w-auto">
            <a
              href={activeFont.url}
              download={activeFont.fileName || `${activeFont.name}.${activeFont.format}`}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white text-xs font-mono font-semibold flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95"
            >
              <Download className="w-3.5 h-3.5 text-red-400" />
              <span>Download File</span>
            </a>

            <button
              onClick={handleCopy}
              className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-mono font-bold flex items-center justify-center gap-2 shadow-md shadow-red-600/20 transition-all active:scale-95"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5 text-white" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Embed Code'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
