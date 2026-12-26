import React, { useEffect, useRef, useState } from 'react';
import { FontItem, StudioSettings } from '../types/font';
import { loadFontFace, loadFontFaceAsync, formatFileSize } from '../utils/fontLoader';
import { Bookmark, Download, Eye, Check } from 'lucide-react';

interface FontCardProps {
  font: FontItem;
  settings: StudioSettings;
  isFavorite: boolean;
  onToggleFavorite: (fontId: string) => void;
  onOpenGlyphs: (font: FontItem) => void;
  layoutMode: 'grid' | 'compact';
}

export const FontCard: React.FC<FontCardProps> = React.memo(({
  font,
  settings,
  isFavorite,
  onToggleFavorite,
  onOpenGlyphs,
  layoutMode
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [fontFamily, setFontFamily] = useState<string>('');
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [fitScale, setFitScale] = useState(1);

  const stageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let isMounted = true;

    try {
      const family = loadFontFace(font);
      if (isMounted) {
        setFontFamily(family);
        setIsLoaded(true);
      }
      loadFontFaceAsync(font).then((readyFamily) => {
        if (isMounted && readyFamily) {
          setFontFamily(readyFamily);
          setIsLoaded(true);
        }
      });
    } catch (err) {
      console.error('Failed to load font face:', font.name, err);
      if (isMounted) setIsLoaded(true);
    }

    return () => {
      isMounted = false;
    };
  }, [font]);

  // Lightweight auto-fit so extra-wide or extra-tall display fonts never wrap awkwardly or clip
  useEffect(() => {
    if (layoutMode !== 'grid') return;

    const measure = () => {
      const stage = stageRef.current;
      const textEl = textRef.current;
      if (!stage || !textEl) return;

      const availW = stage.clientWidth - 28;
      const availH = stage.clientHeight - 20;
      const naturalW = textEl.scrollWidth;
      const naturalH = textEl.scrollHeight;

      if (availW <= 0 || availH <= 0 || naturalW <= 0 || naturalH <= 0) {
        setFitScale(1);
        return;
      }

      const nextScale = Math.min(1, availW / naturalW, availH / naturalH);
      setFitScale((prev) => (Math.abs(prev - nextScale) > 0.01 ? nextScale : prev));
    };

    const raf = window.requestAnimationFrame(measure);
    const t = window.setTimeout(measure, 180);
    window.addEventListener('resize', measure);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t);
      window.removeEventListener('resize', measure);
    };
  }, [
    layoutMode,
    isLoaded,
    fontFamily,
    settings.text,
    settings.size,
    settings.letterSpacing,
    settings.lineHeight,
    settings.textTransform,
    font.name,
  ]);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const response = await fetch(font.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = font.fileName || `${font.name}.${font.format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 1800);
    } catch (err) {
      console.error('Download failed', err);
      window.open(font.url, '_blank');
    } finally {
      setDownloading(false);
    }
  };

  const previewColor = settings.textColor || '#ffffff';
  const previewGlow = settings.glowEffect ? `0 0 14px ${previewColor}` : 'none';
  const displayText = settings.text || font.name;
  const subLabel =
    font.subCategory && font.subCategory !== font.category
      ? font.subCategory.replace(new RegExp(`^${font.category}\\s+`, 'i'), '')
      : '';

  const justifyClass =
    settings.textAlign === 'left'
      ? 'justify-start'
      : settings.textAlign === 'right'
      ? 'justify-end'
      : 'justify-center';

  const originStyle =
    settings.textAlign === 'left'
      ? 'left center'
      : settings.textAlign === 'right'
      ? 'right center'
      : 'center center';

  if (layoutMode === 'compact') {
    return (
      <div
        style={{ contain: 'layout style paint', contentVisibility: 'auto', containIntrinsicSize: '74px' }}
        className="rounded-xl px-4 py-3 border border-slate-800/80 hover:border-red-500/50 bg-slate-950/95 hover:bg-slate-900/95 flex flex-col md:flex-row md:items-center justify-between gap-3 group transition-colors duration-150"
      >
        {/* Info Left */}
        <div className="flex items-center gap-3 min-w-[240px] max-w-[300px] shrink-0">
          <button
            onClick={() => onToggleFavorite(font.id)}
            className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors duration-150 active:scale-95 shrink-0 cursor-pointer ${
              isFavorite
                ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                : 'bg-slate-900/80 border-slate-800 text-slate-500 hover:text-amber-400 hover:border-amber-500/35'
            }`}
            title={isFavorite ? 'Remove Bookmark' : 'Add Bookmark'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isFavorite ? 'fill-amber-400' : ''}`} />
          </button>

          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white font-mono group-hover:text-red-300 transition-colors truncate">
              {font.name}
            </h3>
            <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-400 truncate">
              <span className="text-red-400 font-mono uppercase font-bold">.{font.format}</span>
              <span className="text-slate-700">·</span>
              <span className="truncate">
                {subLabel ? `${font.category} / ${subLabel}` : font.category}
              </span>
              <span className="text-slate-700">·</span>
              <span className="font-mono shrink-0">{formatFileSize(font.sizeBytes)}</span>
            </div>
          </div>
        </div>

        {/* Live Font Sample Center */}
        <div className="flex-1 min-w-0 overflow-hidden px-3 py-1">
          <div
            className="w-full whitespace-nowrap truncate"
            style={{
              fontFamily: isLoaded ? `"${fontFamily}", sans-serif` : 'sans-serif',
              fontSize: `clamp(18px, 2.2vw, ${Math.min(settings.size, 34)}px)`,
              letterSpacing: `${settings.letterSpacing}px`,
              lineHeight: 1.2,
              textTransform: settings.textTransform,
              textAlign: settings.textAlign,
              color: previewColor,
              textShadow: previewGlow,
            }}
          >
            {displayText}
          </div>
        </div>

        {/* Action Buttons Right */}
        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
          <button
            onClick={() => onOpenGlyphs(font)}
            className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-[11px] font-medium flex items-center gap-1.5 transition-colors active:scale-95 cursor-pointer"
            title="Inspect Glyphs"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Glyphs</span>
          </button>

          <button
            onClick={handleDownload}
            disabled={downloading}
            className={`h-8 px-3 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 transition-colors active:scale-95 cursor-pointer ${
              downloaded
                ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                : 'bg-slate-900 hover:bg-red-600 border-slate-700/80 hover:border-red-500 text-slate-100 hover:text-white'
            }`}
            title="Download Font File"
          >
            {downloaded ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            <span>{downloaded ? 'Saved' : 'Download'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ contain: 'layout style paint', contentVisibility: 'auto', containIntrinsicSize: '256px' }}
      className="group relative rounded-2xl border border-slate-800/90 hover:border-red-500/55 bg-slate-950/95 hover:bg-slate-900/95 flex flex-col justify-between overflow-hidden transition-colors duration-200 shadow-lg hover:shadow-red-950/30"
    >
      {/* Subtle Top Red Accent Line (fades in on hover) */}
      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-red-600 via-rose-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />

      {/* Top Metadata Row — Strictly Single-Line for Uniform Card Alignment */}
      <div className="px-4 pt-4 pb-2 flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-bold text-slate-100 group-hover:text-white tracking-tight truncate transition-colors">
            {font.name}
          </h3>
          <div className="flex items-center gap-1.5 mt-1 text-[10px] font-mono text-slate-400 min-w-0">
            <span className="text-red-400 font-bold uppercase shrink-0">{font.format}</span>
            <span className="text-slate-700 shrink-0">•</span>
            <span className="truncate">{subLabel ? `${font.category} · ${subLabel}` : font.category}</span>
            <span className="text-slate-700 shrink-0">•</span>
            <span className="shrink-0 text-slate-500">{formatFileSize(font.sizeBytes)}</span>
          </div>
        </div>

        <button
          onClick={() => onToggleFavorite(font.id)}
          className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors duration-150 active:scale-95 shrink-0 cursor-pointer ${
            isFavorite
              ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
              : 'bg-slate-900/70 border-slate-800/90 text-slate-500 hover:text-amber-400 hover:border-amber-500/35'
          }`}
          title={isFavorite ? 'Remove Bookmark' : 'Add Bookmark'}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isFavorite ? 'fill-amber-400' : ''}`} />
        </button>
      </div>

      {/* Open Specimen Stage — Auto-Scaled Single-Line (Zero Clip, Zero Awkward Wrap) */}
      <div
        ref={stageRef}
        className={`relative h-[128px] px-3.5 flex items-center overflow-hidden ${justifyClass}`}
      >
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(239,68,68,0.09)_0%,_transparent_68%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        />
        <span
          ref={textRef}
          className="relative z-10 inline-block whitespace-nowrap select-text transition-transform duration-150"
          style={{
            fontFamily: isLoaded ? `"${fontFamily}", sans-serif` : 'sans-serif',
            fontSize: `${Math.min(Math.max(settings.size, 22), 54)}px`,
            letterSpacing: `${settings.letterSpacing}px`,
            lineHeight: 1.15,
            textTransform: settings.textTransform,
            color: previewColor,
            textShadow: previewGlow,
            transform: `scale(${fitScale})`,
            transformOrigin: originStyle,
          }}
        >
          {displayText}
        </span>
      </div>

      {/* Minimalist Action Footer */}
      <div className="px-4 py-3 flex items-center justify-between gap-2 bg-slate-900/35 border-t border-slate-800/70">
        <button
          onClick={() => onOpenGlyphs(font)}
          className="h-8 px-3 rounded-xl bg-transparent hover:bg-slate-800/80 border border-slate-800/80 hover:border-slate-700 text-slate-300 hover:text-white text-[11px] font-semibold flex items-center gap-1.5 transition-colors duration-150 active:scale-95 cursor-pointer"
          title="Inspect Glyphs & Character Map"
        >
          <Eye className="w-3.5 h-3.5 shrink-0" />
          <span>Glyphs</span>
        </button>

        <button
          onClick={handleDownload}
          disabled={downloading}
          className={`h-8 px-3.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 transition-colors duration-150 active:scale-95 disabled:opacity-50 cursor-pointer ${
            downloaded
              ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 hover:bg-red-600 border-slate-700/80 hover:border-red-500 text-slate-100 hover:text-white shadow-sm'
          }`}
          title="Download Font File (.ttf/.otf)"
        >
          {downloaded ? (
            <Check className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <Download className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{downloaded ? 'Saved!' : 'Download'}</span>
        </button>
      </div>
    </div>
  );
});
