import React, { useState } from 'react';
import { FontItem, StudioSettings } from '../types/font';
import { loadFontFace } from '../utils/fontLoader';
import { X, Bookmark, Download, Trash2, Code2, Check } from 'lucide-react';

interface FavoritesModalProps {
  fonts: FontItem[];
  settings: StudioSettings;
  onRemoveFavorite: (fontId: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export const FavoritesModal: React.FC<FavoritesModalProps> = ({
  fonts,
  settings,
  onRemoveFavorite,
  onClearAll,
  onClose
}) => {
  const [customText, setCustomText] = useState(settings.text);
  const [fontSize, setFontSize] = useState(settings.size);
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopyAllCSS = () => {
    if (fonts.length === 0) return;
    const cssBlocks = fonts.map(f =>
      `@font-face {\n  font-family: '${f.name}';\n  src: url('${f.url}') format('${f.format}');\n}`
    ).join('\n\n');
    navigator.clipboard.writeText(cssBlocks);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  if (fonts.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn gpu-smooth">
        <div className="glass-panel rounded-2xl p-5 sm:p-6 max-w-md w-full text-center space-y-4 border border-slate-800 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/20 shadow-lg shadow-amber-500/10">
            <Bookmark className="w-6 h-6 fill-amber-400/20" />
          </div>
          <h3 className="text-base font-bold text-white font-mono">No Bookmarked Fonts Saved</h3>
          <p className="text-xs text-slate-400 leading-relaxed font-sans">
            Bookmark fonts by clicking the bookmark icon on any font card in the catalog to save them to your collection.
          </p>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition-all shadow-md shadow-red-600/20"
          >
            Back to Catalog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/60 backdrop-blur-md animate-fadeIn gpu-smooth">
      <div className="rounded-3xl w-full max-w-6xl max-h-[96vh] sm:max-h-[92vh] flex flex-col border border-slate-700/60 shadow-2xl overflow-hidden bg-slate-950/50 backdrop-blur-xl">
        
        {/* Responsive Modal Header */}
        <div className="p-3.5 sm:p-5 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/30">
          <div className="flex items-center justify-between sm:justify-start gap-2.5 w-full sm:w-auto">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 sm:p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-md shadow-amber-500/10 shrink-0">
                <Bookmark className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-400/20" />
              </div>
              <div className="min-w-0">
                <h2 className="text-xs sm:text-base md:text-lg font-bold text-white font-mono flex flex-wrap items-center gap-1.5 leading-tight">
                  <span className="truncate">Bookmarked Favorites</span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] sm:text-xs bg-amber-500/20 text-amber-300 font-bold whitespace-nowrap shrink-0">
                    {fonts.length} Saved
                  </span>
                </h2>
                <p className="text-[10px] sm:text-xs text-slate-400 font-sans truncate">Your saved personal font collection drawer</p>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={onClose}
              className="sm:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Action Buttons Grid on Mobile */}
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-1.5 sm:gap-2 w-full sm:w-auto pt-1 sm:pt-0">
            <button
              onClick={handleCopyAllCSS}
              className="px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-xl bg-slate-950/60 border border-slate-700/60 text-slate-300 hover:text-amber-400 hover:border-amber-500/40 text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 transition-all shadow-sm truncate cursor-pointer"
              title="Copy @font-face CSS for all bookmarked fonts"
            >
              {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : <Code2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
              <span className="truncate">{copiedAll ? 'Copied!' : 'Copy CSS'}</span>
            </button>

            <button
              onClick={onClearAll}
              className="px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl bg-slate-950/60 border border-slate-700/60 text-rose-400 hover:bg-rose-950/30 text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 transition-all truncate cursor-pointer"
              title="Clear all bookmarked fonts"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Clear</span>
            </button>

            {/* Desktop Close Button */}
            <button
              onClick={onClose}
              className="hidden sm:inline-flex p-2 rounded-xl bg-slate-950/60 border border-slate-700/60 text-slate-400 hover:text-white hover:border-slate-600 transition-all ml-1 shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Studio Controls Header Bar */}
        <div className="px-3.5 sm:px-5 py-2.5 bg-slate-950/30 border-b border-slate-800/80 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-4 backdrop-blur-md">
          <div className="w-full sm:flex-1 sm:min-w-[200px]">
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Type custom text to preview favorites..."
              className="w-full px-3 py-2 sm:py-1.5 rounded-xl bg-slate-950/40 border border-slate-800 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-500/50"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-start gap-3 text-xs w-full sm:w-auto">
            <span className="text-slate-400 font-mono shrink-0">Size:</span>
            <input
              type="range"
              min="16"
              max="96"
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full sm:w-32 cursor-pointer"
            />
            <span className="font-mono text-amber-400 font-bold w-10 text-right shrink-0">{fontSize}px</span>
          </div>
        </div>

        {/* Grid Cards Container inside Modal */}
        <div className="p-3.5 sm:p-5 flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {fonts.map((font) => {
            const family = loadFontFace(font);
            return (
              <div 
                key={font.id}
                className="rounded-2xl p-3.5 sm:p-4 border border-slate-700/50 flex flex-col justify-between space-y-3 relative group bg-slate-950/40 backdrop-blur-md shadow-xl"
              >
                {/* Column Card Header */}
                <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-800">
                  <div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-white font-mono line-clamp-1">{font.name}</h3>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono mt-0.5">
                      <span className="text-red-400 uppercase font-bold">.{font.format}</span>
                      <span>•</span>
                      <span className="truncate">{font.category}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => onRemoveFavorite(font.id)}
                    className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-rose-950/40 hover:text-rose-400 hover:border-rose-500/40 transition-all shrink-0"
                    title="Remove from bookmarks"
                  >
                    <Bookmark className="w-3.5 h-3.5 fill-amber-400" />
                  </button>
                </div>

                {/* Main Rendered Text */}
                <div className="min-h-[95px] sm:min-h-[110px] flex items-center justify-center p-3 rounded-xl bg-slate-950/60 border border-slate-900 shadow-inner overflow-hidden">
                  <div
                    className="w-full break-words text-slate-100 transition-all duration-150"
                    style={{
                      fontFamily: `"${family}", sans-serif`,
                      fontSize: `clamp(14px, 7vw, ${fontSize}px)`,
                      letterSpacing: `${settings.letterSpacing}px`,
                      lineHeight: settings.lineHeight,
                      textTransform: settings.textTransform,
                      textAlign: settings.textAlign,
                      color: settings.textColor,
                      textShadow: settings.glowEffect ? `0 0 12px ${settings.textColor}` : 'none'
                    }}
                  >
                    {customText || font.name}
                  </div>
                </div>

                {/* Column Card Footer */}
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-[10px] sm:text-[11px] font-mono text-slate-400">Weight: {font.weight}</span>
                  <a
                    href={font.url}
                    download={font.fileName}
                    className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-[11px] sm:text-xs flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>Download</span>
                  </a>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
