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

  // Lightweight auto-fit so extra-wide display fonts or long custom text never clip or wrap awkwardly
  useEffect(() => {
    const measure = () => {
      const stage = stageRef.current;
      const textEl = textRef.current;
      if (!stage || !textEl) return;

      const availW = stage.clientWidth - 8;
      const naturalW = textEl.scrollWidth;

      if (availW <= 0 || naturalW <= 0) {
        setFitScale(1);
        return;
      }

      const nextScale = Math.min(1, availW / naturalW);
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

  // Avoid ugly redundant labels like "[z] Arista · Z Arista"
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const showCategory = Boolean(font.category) && norm(font.category) !== norm(font.name);
  const categoryText = subLabel ? `${font.category} / ${subLabel}` : font.category;

  const isCompactRow = layoutMode === 'compact';

  return (
    <div
      style={{
        contain: 'layout style paint',
        contentVisibility: 'auto',
        containIntrinsicSize: isCompactRow ? '82px' : '96px',
      }}
      className={`group relative rounded-xl border border-slate-800/90 hover:border-red-500/55 bg-slate-950/95 hover:bg-slate-900/95 flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-6 overflow-hidden transition-[border-color,background-color] duration-150 ${
        isCompactRow ? 'px-4 py-3.5 sm:px-5' : 'px-4 py-4 sm:px-5'
      }`}
    >
      {/* Left Hover Accent Bar (Razor-thin signature red) */}
      <div
        aria-hidden
        className="absolute left-0 inset-y-0 w-[2px] bg-gradient-to-b from-red-500 via-rose-400 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none"
      />

      {/* 1. LEFT — Clean Font Name & Metadata */}
      <div
        className={`flex items-baseline justify-between md:flex-col md:justify-center gap-1.5 min-w-0 shrink-0 ${
          isCompactRow ? 'md:w-[190px] lg:w-[230px] xl:w-[260px]' : 'md:w-[170px] lg:w-[190px]'
        }`}
      >
        <h3 className="text-[14px] font-bold text-slate-100 group-hover:text-white tracking-tight truncate transition-colors">
          {font.name}
        </h3>
        <div className="flex items-center gap-1.5 text-[10.5px] font-mono text-slate-500 shrink-0 md:w-full min-w-0">
          <span className="text-red-400 font-bold uppercase shrink-0">{font.format}</span>
          <span className="text-slate-700 shrink-0">·</span>
          <span className="tabular-nums shrink-0">{formatFileSize(font.sizeBytes)}</span>
          {showCategory && (
            <>
              <span className="text-slate-700 hidden md:inline shrink-0">·</span>
              <span className="text-slate-400 truncate hidden md:inline">{categoryText}</span>
            </>
          )}
        </div>
      </div>

      {/* 2. CENTER — Huge Unobstructed Live Font Preview (Zero Dead Space) */}
      <div
        ref={stageRef}
        className="flex-1 min-w-0 overflow-hidden flex items-center justify-start py-0.5 md:py-0"
      >
        <span
          ref={textRef}
          className="inline-block whitespace-nowrap transition-transform duration-150"
          style={{
            fontFamily: isLoaded ? `"${fontFamily}", sans-serif` : 'sans-serif',
            fontSize: isCompactRow
              ? `clamp(26px, 5vw, ${Math.min(Math.max(settings.size, 32), 44)}px)`
              : `clamp(24px, 4.5vw, ${Math.min(Math.max(settings.size, 28), 38)}px)`,
            letterSpacing: `${settings.letterSpacing}px`,
            lineHeight: 1.15,
            textTransform: settings.textTransform,
            color: previewColor,
            textShadow: previewGlow,
            transform: `scale(${fitScale})`,
            transformOrigin: 'left center',
          }}
        >
          {displayText}
        </span>
      </div>

      {/* 3. RIGHT — Sleek Single-Row Action Bar */}
      <div className="shrink-0 flex items-center justify-end gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800/70">
        <button
          onClick={() => onOpenGlyphs(font)}
          className="h-9 w-9 sm:w-auto sm:px-3 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors duration-150 active:scale-95 cursor-pointer"
          title="Inspect Glyphs & Character Map"
          aria-label="Inspect Glyphs"
        >
          <Eye className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
          <span className="hidden lg:inline">Glyphs</span>
        </button>

        <button
          onClick={() => onToggleFavorite(font.id)}
          className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors duration-150 active:scale-95 shrink-0 cursor-pointer ${
            isFavorite
              ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
              : 'bg-slate-900/90 hover:bg-slate-800 border-slate-800 hover:border-amber-500/35 text-slate-400 hover:text-amber-400'
          }`}
          title={isFavorite ? 'Remove Bookmark' : 'Add Bookmark'}
          aria-label={isFavorite ? 'Remove Bookmark' : 'Add Bookmark'}
        >
          <Bookmark className={`w-4 h-4 sm:w-3.5 sm:h-3.5 ${isFavorite ? 'fill-amber-400' : ''}`} />
        </button>

        <button
          onClick={handleDownload}
          disabled={downloading}
          className={`flex-1 md:flex-none h-9 px-3.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors duration-150 active:scale-95 disabled:opacity-50 cursor-pointer ${
            downloaded
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-slate-900 hover:bg-red-600 border-slate-700/80 hover:border-red-500 text-white'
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
