import React, { useEffect, useState } from 'react';
import { FontItem } from '../types/font';
import { loadFontFace, formatFileSize } from '../utils/fontLoader';
import { X, Download, Code2, Check, Sparkles } from 'lucide-react';

interface GlyphModalProps {
  font: FontItem | null;
  onClose: () => void;
}

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz'.split('');
const NUMBERS = '0123456789'.split('');
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:\'",.<>?/~`'.split('');

const TAB_OPTIONS = [
  { id: 'all', label: 'All Glyphs' },
  { id: 'upper', label: 'Uppercase' },
  { id: 'lower', label: 'Lowercase' },
  { id: 'nums', label: 'Numbers' },
  { id: 'symbols', label: 'Symbols' }
] as const;

export const GlyphModal: React.FC<GlyphModalProps> = ({ font, onClose }) => {
  const [fontFamily, setFontFamily] = useState<string>('sans-serif');
  const [selectedTab, setSelectedTab] = useState<'all' | 'upper' | 'lower' | 'nums' | 'symbols'>('all');
  const [copiedCSS, setCopiedCSS] = useState<boolean>(false);
  const [copiedChar, setCopiedChar] = useState<string | null>(null);

  useEffect(() => {
    if (font) {
      const family = loadFontFace(font);
      setFontFamily(family);
    }
  }, [font]);

  if (!font) return null;

  const handleCopyCSS = () => {
    const cssCode = `@font-face {\n  font-family: '${font.name}';\n  src: url('${font.url}') format('${font.format}');\n}`;
    navigator.clipboard.writeText(cssCode);
    setCopiedCSS(true);
    setTimeout(() => setCopiedCSS(false), 2000);
  };

  const handleCopyChar = (char: string) => {
    navigator.clipboard.writeText(char);
    setCopiedChar(char);
    setTimeout(() => setCopiedChar(null), 1500);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = font.url;
    link.download = font.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-fadeIn gpu-smooth">
      <div className="rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col border border-slate-700/60 shadow-2xl overflow-hidden bg-slate-950/50 backdrop-blur-xl">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between gap-4 bg-slate-950/30">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white font-mono">{font.name}</h2>
              <span className="px-2 py-0.5 rounded text-xs font-mono font-extrabold bg-red-500/10 text-red-400 border border-red-500/20 uppercase">
                .{font.format}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              Category: <span className="text-slate-200 font-bold">{font.category}</span> • Size: <span className="text-slate-200 font-bold">{formatFileSize(font.sizeBytes)}</span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-950/60 border border-slate-700/60 text-slate-400 hover:text-white hover:border-slate-600 transition-all active:scale-95 shadow-sm cursor-pointer"
            title="Close Inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hero Font Preview Banner */}
        <div className="p-6 bg-slate-950/20 border-b border-slate-800/80 text-center overflow-x-auto backdrop-blur-sm">
          <div 
            className="text-3xl sm:text-4xl text-white font-semibold tracking-wide py-1"
            style={{ fontFamily: `"${fontFamily}", sans-serif` }}
          >
            Avengers • Aa Bb Cc Dd 123 !@#
          </div>
        </div>

        {/* Tab Filters Toolbar */}
        <div className="px-5 py-3 bg-slate-950/30 border-b border-slate-800/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none backdrop-blur-md">
          {TAB_OPTIONS.map((tab) => {
            const isActive = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id as typeof selectedTab)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold font-mono transition-all duration-200 whitespace-nowrap active:scale-95 cursor-pointer ${
                  isActive
                    ? 'bg-red-600 text-white shadow-sm shadow-red-600/30'
                    : 'bg-slate-950/40 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Character Map Grid Container */}
        <div className="p-5 flex-1 overflow-y-auto max-h-[380px] space-y-6 scrollbar-none">
          
          {(selectedTab === 'all' || selectedTab === 'upper') && (
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase font-mono mb-2.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> Uppercase Letters
              </h4>
              <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-13 gap-2">
                {UPPERCASE.map((char) => (
                  <button
                    key={char}
                    onClick={() => handleCopyChar(char)}
                    className="p-2.5 rounded-xl bg-slate-950/40 border border-slate-700/50 hover:border-red-500/50 hover:bg-slate-900/50 backdrop-blur-sm flex flex-col items-center justify-center group transition-all duration-200 active:scale-90 shadow-sm relative cursor-pointer"
                    title={`Click to copy '${char}'`}
                  >
                    <span 
                      className="text-xl text-white group-hover:text-red-400 transition-colors"
                      style={{ fontFamily: `"${fontFamily}", sans-serif` }}
                    >
                      {char}
                    </span>
                    <span className="text-[9px] font-mono text-slate-500 mt-1">{char}</span>
                    {copiedChar === char && (
                      <span className="absolute -top-6 px-1.5 py-0.5 rounded bg-red-600 text-[9px] text-white font-mono font-bold shadow-md animate-fadeIn">
                        Copied!
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {(selectedTab === 'all' || selectedTab === 'lower') && (
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase font-mono mb-2.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Lowercase Letters
              </h4>
              <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-13 gap-2">
                {LOWERCASE.map((char) => (
                  <button
                    key={char}
                    onClick={() => handleCopyChar(char)}
                    className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-900 flex flex-col items-center justify-center group transition-all duration-200 active:scale-90 shadow-sm relative"
                    title={`Click to copy '${char}'`}
                  >
                    <span 
                      className="text-xl text-white group-hover:text-amber-400 transition-colors"
                      style={{ fontFamily: `"${fontFamily}", sans-serif` }}
                    >
                      {char}
                    </span>
                    <span className="text-[9px] font-mono text-slate-500 mt-1">{char}</span>
                    {copiedChar === char && (
                      <span className="absolute -top-6 px-1.5 py-0.5 rounded bg-amber-500 text-[9px] text-slate-950 font-mono font-bold shadow-md animate-fadeIn">
                        Copied!
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {(selectedTab === 'all' || selectedTab === 'nums') && (
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase font-mono mb-2.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" /> Numbers
              </h4>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                {NUMBERS.map((char) => (
                  <button
                    key={char}
                    onClick={() => handleCopyChar(char)}
                    className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900 flex flex-col items-center justify-center group transition-all duration-200 active:scale-90 shadow-sm relative"
                    title={`Click to copy '${char}'`}
                  >
                    <span 
                      className="text-xl text-white group-hover:text-cyan-400 transition-colors"
                      style={{ fontFamily: `"${fontFamily}", sans-serif` }}
                    >
                      {char}
                    </span>
                    <span className="text-[9px] font-mono text-slate-500 mt-1">{char}</span>
                    {copiedChar === char && (
                      <span className="absolute -top-6 px-1.5 py-0.5 rounded bg-cyan-500 text-[9px] text-slate-950 font-mono font-bold shadow-md animate-fadeIn">
                        Copied!
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {(selectedTab === 'all' || selectedTab === 'symbols') && (
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase font-mono mb-2.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Symbols & Punctuation
              </h4>
              <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-13 gap-2">
                {SYMBOLS.map((char, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleCopyChar(char)}
                    className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-900 flex flex-col items-center justify-center group transition-all duration-200 active:scale-90 shadow-sm relative"
                    title={`Click to copy '${char}'`}
                  >
                    <span 
                      className="text-xl text-white group-hover:text-emerald-400 transition-colors"
                      style={{ fontFamily: `"${fontFamily}", sans-serif` }}
                    >
                      {char}
                    </span>
                    <span className="text-[9px] font-mono text-slate-500 mt-1">{char}</span>
                    {copiedChar === char && (
                      <span className="absolute -top-6 px-1.5 py-0.5 rounded bg-emerald-500 text-[9px] text-slate-950 font-mono font-bold shadow-md animate-fadeIn">
                        Copied!
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800/80 flex items-center justify-between gap-3 bg-slate-950">
          <button
            onClick={handleCopyCSS}
            className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 text-xs font-mono font-semibold flex items-center gap-2 transition-all active:scale-95 shadow-sm"
          >
            {copiedCSS ? <Check className="w-4 h-4 text-emerald-400" /> : <Code2 className="w-4 h-4 text-red-400" />}
            <span>{copiedCSS ? 'CSS Copied!' : 'Copy @font-face Code'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs flex items-center gap-2 shadow-md shadow-red-600/25 transition-all active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>Download {font.fileName}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
