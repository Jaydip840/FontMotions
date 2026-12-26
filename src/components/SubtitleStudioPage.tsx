import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Subtitles,
  Upload,
  Languages,
  Wand2,
  Download,
  Trash2,
  Plus,
  Loader2,
  Check,
  AlertCircle,
  Sliders,
  Sparkles,
  Clapperboard,
  Play,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { FontItem } from '../types/font';
import { loadFontFaceAsync } from '../utils/fontLoader';
import { CustomDropdown, DropdownOption } from './CustomDropdown';
import {
  SubtitleCue,
  SegmentMode,
  TextCaseMode,
  WhisperModelId,
  SUBTITLE_LANGUAGES,
  TARGET_LANGUAGES,
  DEMO_SAMPLE_CUES,
  resegmentCues,
  applyTextCase,
  buildSRT,
  buildVTT,
  buildTXT,
  buildAfterEffectsJSX,
  triggerFileDownload,
  extractAudio16kMono,
  splitIntoSpeechSegments,
  whisperOutputToCues,
  translateCues,
} from '../utils/subtitleUtils';

interface SubtitleStudioPageProps {
  fonts: FontItem[];
  onProcessingChange?: (processing: boolean) => void;
}

type DisplayMode = 'translated' | 'original' | 'bilingual';
type VerticalPos = 'top' | 'middle' | 'bottom';

export const SubtitleStudioPage: React.FC<SubtitleStudioPageProps> = ({
  fonts,
  onProcessingChange,
}) => {
  // Video / Audio State
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [isAudioOnly, setIsAudioOnly] = useState<boolean>(false);
  const [mediaDuration, setMediaDuration] = useState<number>(12);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Caption Source & Segmented Cues
  const [baseCues, setBaseCues] = useState<SubtitleCue[]>([]);
  const [cues, setCues] = useState<SubtitleCue[]>([]);

  // Segmentation Settings
  const [segmentMode, setSegmentMode] = useState<SegmentMode>('sentence');
  const [customWordsPerCue, setCustomWordsPerCue] = useState<number>(3);
  const [customMaxChars, setCustomMaxChars] = useState<number>(32);
  const [customMaxDuration, setCustomMaxDuration] = useState<number>(3.0);
  const [caseMode, setCaseMode] = useState<TextCaseMode>('original');

  // Language & Translation State
  const [sourceLang, setSourceLang] = useState<string>('auto');
  const [targetLang, setTargetLang] = useState<string>('hi');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('translated');
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [translateProgress, setTranslateProgress] = useState<{ done: number; total: number }>({
    done: 0,
    total: 0,
  });

  // FontMotions Subtitle Engine State (runs in background worker even when switching pages)
  const [engineModel, setEngineModel] = useState<WhisperModelId>('onnx-community/whisper-small');
  const [directEnglish, setDirectEnglish] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>('');
  const workerRef = useRef<Worker | null>(null);

  // Live Overlay Styling
  const [overlaySize, setOverlaySize] = useState<number>(28);
  const [overlayColor, setOverlayColor] = useState<string>('#ffffff');
  const [highlightColor, setHighlightColor] = useState<string>('#facc15');
  const [showBgBox, setShowBgBox] = useState<boolean>(true);
  const [verticalPos, setVerticalPos] = useState<VerticalPos>('bottom');
  const [overlayFontFamily, setOverlayFontFamily] = useState<string>('');

  // Status Feedback
  const [statusMsg, setStatusMsg] = useState<{ type: 'info' | 'error' | 'success'; text: string } | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  // Notify parent header indicator when background processing runs
  useEffect(() => {
    onProcessingChange?.(isProcessing || isTranslating);
  }, [isProcessing, isTranslating, onProcessingChange]);

  // Branded FontMotions Engine Model Options (no third-party AI name exposed)
  const modelOptions: DropdownOption[] = useMemo(
    () => [
      { value: 'onnx-community/whisper-small', label: 'FontMotions Small', sublabel: 'Best Accuracy · Hindi / Gujarati / EN' },
      { value: 'onnx-community/whisper-base', label: 'FontMotions Base', sublabel: 'Balanced · Faster' },
      { value: 'onnx-community/whisper-tiny', label: 'FontMotions Tiny', sublabel: 'Fastest' },
    ],
    []
  );

  const caseModeOptions: DropdownOption[] = useMemo(
    () => [
      { value: 'original', label: 'Original' },
      { value: 'upper', label: 'UPPERCASE' },
      { value: 'title', label: 'Title Case' },
      { value: 'lower', label: 'lowercase' },
    ],
    []
  );

  const sourceLangOptions: DropdownOption[] = useMemo(
    () => SUBTITLE_LANGUAGES.map((l) => ({ value: l.code, label: l.label })),
    []
  );

  const targetLangOptions: DropdownOption[] = useMemo(
    () => TARGET_LANGUAGES.map((l) => ({ value: l.code, label: l.label })),
    []
  );

  // Load Poppins Black for clean subtitle preview
  useEffect(() => {
    const poppins =
      fonts.find((f) => f.name.toLowerCase() === 'poppins black') ||
      fonts.find((f) => /poppins/i.test(f.name)) ||
      fonts[0];
    if (!poppins) return;
    let cancelled = false;
    loadFontFaceAsync(poppins).then((fam) => {
      if (!cancelled) setOverlayFontFamily(fam);
    });
    return () => {
      cancelled = true;
    };
  }, [fonts]);

  // Revoke object URL only on full unload/change (never on tab switch since component stays mounted)
  useEffect(() => {
    return () => {
      if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    };
  }, [mediaUrl]);

  // Automatically re-segment when baseCues or mode settings change (preserves translations)
  useEffect(() => {
    if (baseCues.length === 0) {
      setCues([]);
      return;
    }
    const next = resegmentCues(
      baseCues,
      segmentMode,
      customWordsPerCue,
      customMaxChars,
      customMaxDuration
    );
    setCues(next);
  }, [baseCues, segmentMode, customWordsPerCue, customMaxChars, customMaxDuration]);

  // Cleanup worker only when browser page actually unloads
  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  const handleMediaSelect = (file: File | null) => {
    if (!file) return;
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    const url = URL.createObjectURL(file);
    setMediaFile(file);
    setMediaUrl(url);
    setIsAudioOnly(file.type.startsWith('audio/'));
    setCurrentTime(0);
    setStatusMsg({ type: 'success', text: `Loaded "${file.name}" (${(file.size / (1024 * 1024)).toFixed(1)} MB)` });
  };

  const handleLoadDemo = () => {
    setBaseCues(DEMO_SAMPLE_CUES);
    setMediaDuration(10.5);
    setDisplayMode('original');
    setStatusMsg({ type: 'info', text: 'Demo captions loaded.' });
  };

  const handleCancelGenerate = () => {
    workerRef.current?.terminate();
    workerRef.current = null;
    setIsProcessing(false);
    setProgress(0);
    setStatusText('');
    setStatusMsg({ type: 'info', text: 'Subtitle generation cancelled.' });
  };

  const handleGenerateSubtitles = async () => {
    if (!mediaFile) {
      setStatusMsg({ type: 'error', text: 'Please upload a video or audio file first.' });
      return;
    }

    try {
      setIsProcessing(true);
      setProgress(0);
      setStatusText('Preparing audio track...');
      setStatusMsg(null);

      const audio16k = await extractAudio16kMono(mediaFile);
      const speechSegments = splitIntoSpeechSegments(audio16k, 16000);
      setStatusText(`Processing ${speechSegments.length} audio segment${speechSegments.length === 1 ? '' : 's'}...`);

      if (!workerRef.current) {
        workerRef.current = new Worker(
          new URL('../workers/whisperWorker.ts', import.meta.url),
          { type: 'module' }
        );
      }

      const worker = workerRef.current;

      await new Promise<void>((resolve, reject) => {
        worker.onmessage = (event: MessageEvent) => {
          const msg = event.data;
          if (!msg) return;

          if (msg.type === 'status') {
            setStatusText(msg.message || 'Processing...');
            if (typeof msg.progress === 'number') setProgress(msg.progress);
          } else if (msg.type === 'progress') {
            if (typeof msg.progress === 'number') setProgress(msg.progress);
            if (msg.message) setStatusText(msg.message);
          } else if (msg.type === 'complete') {
            const generated = whisperOutputToCues(msg.output, mediaDuration || 12);
            if (generated.length === 0) {
              reject(new Error('No clear speech detected. Please select the spoken language and try again.'));
              return;
            }
            setBaseCues(generated);
            if (directEnglish) {
              setTargetLang('en');
            }
            setDisplayMode('original');
            setStatusMsg({
              type: 'success',
              text: `Generated ${generated.length} subtitles successfully!`,
            });
            resolve();
          } else if (msg.type === 'error') {
            reject(new Error(msg.error || 'Subtitle generation failed.'));
          }
        };

        worker.onerror = (err) => {
          reject(new Error(err.message || 'Engine error. Try FontMotions Base or Tiny.'));
        };

        const transferables = speechSegments.map((s) => s.audio.buffer);
        worker.postMessage(
          {
            type: 'transcribe',
            segments: speechSegments,
            modelId: engineModel,
            language: sourceLang,
            task: directEnglish ? 'translate' : 'transcribe',
          },
          transferables
        );
      });
    } catch (err: any) {
      setStatusMsg({
        type: 'error',
        text: err?.message || 'Could not generate subtitles. Try FontMotions Base or Tiny.',
      });
    } finally {
      setIsProcessing(false);
      setProgress(0);
      setStatusText('');
    }
  };

  const handleTranslate = async () => {
    const sourceList = baseCues.length > 0 ? baseCues : cues;
    if (sourceList.length === 0) {
      setStatusMsg({ type: 'error', text: 'Generate subtitles first before translating.' });
      return;
    }

    try {
      setIsTranslating(true);
      setTranslateProgress({ done: 0, total: sourceList.length });
      const tgtLabel = TARGET_LANGUAGES.find((l) => l.code === targetLang)?.label || targetLang;
      setStatusMsg({
        type: 'info',
        text: `Translating ${sourceList.length} lines to ${tgtLabel}...`,
      });

      const translatedBase = await translateCues(
        sourceList,
        sourceLang,
        targetLang,
        (done, total) => setTranslateProgress({ done, total })
      );

      setBaseCues(translatedBase);
      setDisplayMode('translated');
      setStatusMsg({ type: 'success', text: `Translated ${translatedBase.length} lines into ${tgtLabel}!` });
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || 'Translation failed. Please retry.' });
    } finally {
      setIsTranslating(false);
    }
  };

  const seekTo = (time: number) => {
    const el = videoRef.current || audioRef.current;
    if (el) {
      el.currentTime = Math.max(0, time);
    }
    setCurrentTime(Math.max(0, time));
  };

  const updateCueField = (id: string, field: keyof SubtitleCue, value: string | number) => {
    setCues((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const deleteCue = (id: string) => {
    setCues((prev) => prev.filter((c) => c.id !== id));
  };

  const addCue = () => {
    const lastEnd = cues.length > 0 ? cues[cues.length - 1].end : 0;
    setCues((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        start: Number(lastEnd.toFixed(2)),
        end: Number((lastEnd + 2).toFixed(2)),
        text: 'New subtitle line',
      },
    ]);
  };

  const activeCue = useMemo(
    () => cues.find((c) => currentTime >= c.start && currentTime <= c.end) || null,
    [cues, currentTime]
  );

  const activeWordText = useMemo(() => {
    if (!activeCue?.words?.length) return null;
    return activeCue.words.find((x) => currentTime >= x.start && currentTime <= x.end)?.word || null;
  }, [activeCue, currentTime]);

  const handleExport = (format: 'srt' | 'vtt' | 'txt' | 'jsx') => {
    if (cues.length === 0) {
      setStatusMsg({ type: 'error', text: 'No subtitles to download yet.' });
      return;
    }
    const useTranslated = displayMode === 'translated';
    const isBilingual = displayMode === 'bilingual';
    const baseName = mediaFile ? mediaFile.name.replace(/\.[^/.]+$/, '') : 'fontmotions-subtitles';

    if (format === 'srt') {
      triggerFileDownload(`${baseName}.srt`, buildSRT(cues, useTranslated, caseMode, isBilingual));
    } else if (format === 'vtt') {
      triggerFileDownload(`${baseName}.vtt`, buildVTT(cues, useTranslated, caseMode, isBilingual));
    } else if (format === 'txt') {
      triggerFileDownload(`${baseName}.txt`, buildTXT(cues, useTranslated, caseMode, isBilingual));
    } else {
      triggerFileDownload(
        `${baseName}-AE.jsx`,
        buildAfterEffectsJSX(cues, useTranslated, caseMode),
        'application/javascript;charset=utf-8'
      );
    }

    setExportSuccess(format);
    setTimeout(() => setExportSuccess(null), 1800);
  };

  const posClass =
    verticalPos === 'top'
      ? 'top-5'
      : verticalPos === 'middle'
      ? 'top-1/2 -translate-y-1/2'
      : 'bottom-12';

  const renderedOverlayPrimary = activeCue
    ? applyTextCase(
        displayMode === 'original' ? activeCue.text : activeCue.translatedText || activeCue.text,
        caseMode
      )
    : '';

  const renderedOverlaySecondary =
    activeCue && displayMode === 'bilingual' && activeCue.translatedText
      ? applyTextCase(activeCue.text, caseMode)
      : '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 relative z-10">
      {/* Compact Hero Header */}
      <div className="rounded-3xl p-5 sm:p-6 border border-slate-700/60 bg-slate-950/92 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/15 border border-red-500/30 text-red-300 text-[11px] font-mono font-bold">
              <Subtitles className="w-3.5 h-3.5" />
              <span>FONTMOTIONS SUBTITLE STUDIO</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Auto Video Subtitles &amp; Translator
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLoadDemo}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-slate-200 hover:text-white flex items-center gap-2 transition-all active:scale-95 cursor-pointer self-start sm:self-center"
          >
            <Play className="w-3.5 h-3.5 text-red-400" />
            <span>Try Demo</span>
          </button>
        </div>
      </div>

      {/* Status Alert */}
      {statusMsg && (
        <div
          className={`rounded-2xl px-4 py-3 border text-xs font-mono flex items-center justify-between gap-3 ${
            statusMsg.type === 'error'
              ? 'bg-rose-950/60 border-rose-500/40 text-rose-200'
              : statusMsg.type === 'success'
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
              : 'bg-slate-900/90 border-slate-700 text-slate-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMsg.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            ) : statusMsg.type === 'success' ? (
              <Check className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <Sparkles className="w-4 h-4 shrink-0 text-amber-400" />
            )}
            <span>{statusMsg.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-slate-400 hover:text-white shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Video Player + Clean Generator */}
        <div className="lg:col-span-6 space-y-5">
          {/* Video / Audio Player */}
          <div className="rounded-3xl border border-slate-700/60 bg-slate-950/92 shadow-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-white truncate">
                <Clapperboard className="w-4 h-4 text-red-400 shrink-0" />
                <span className="truncate">{mediaFile ? mediaFile.name : 'Video / Audio Preview'}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*,audio/*"
                  className="hidden"
                  onChange={(e) => handleMediaSelect(e.target.files?.[0] || null)}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{mediaFile ? 'Change Video' : 'Upload Video'}</span>
                </button>
              </div>
            </div>

            <div className="relative bg-black min-h-[260px] sm:min-h-[320px] flex items-center justify-center overflow-hidden">
              {mediaUrl ? (
                isAudioOnly ? (
                  <div className="w-full p-8 flex flex-col items-center justify-center gap-4 min-h-[260px]">
                    <div className="w-16 h-16 rounded-2xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400">
                      <Subtitles className="w-8 h-8" />
                    </div>
                    <audio
                      ref={audioRef}
                      src={mediaUrl}
                      controls
                      className="w-full max-w-md"
                      onLoadedMetadata={(e) => setMediaDuration(e.currentTarget.duration || 12)}
                      onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    />
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    src={mediaUrl}
                    controls
                    className="w-full max-h-[380px] object-contain"
                    onLoadedMetadata={(e) => setMediaDuration(e.currentTarget.duration || 12)}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                  />
                )
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-[280px] flex flex-col items-center justify-center gap-3 p-6 text-center cursor-pointer hover:bg-slate-900/40 transition-colors"
                >
                  <div className="w-14 h-14 rounded-2xl bg-red-600/15 border border-red-500/30 text-red-400 flex items-center justify-center">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Drop or click to upload Video / Audio</p>
                    <p className="text-[11px] text-slate-400 mt-1">MP4, MOV, WEBM, MKV, MP3, WAV, M4A</p>
                  </div>
                </div>
              )}

              {activeCue && renderedOverlayPrimary && (
                <div
                  className={`absolute inset-x-4 ${posClass} pointer-events-none flex flex-col items-center text-center gap-1 z-20`}
                >
                  <div
                    className={`px-3 py-1 rounded-lg max-w-[92%] leading-snug ${
                      showBgBox ? 'bg-black/75 shadow-lg' : ''
                    }`}
                    style={{
                      fontFamily: overlayFontFamily ? `"${overlayFontFamily}", sans-serif` : 'sans-serif',
                      fontSize: `${overlaySize}px`,
                      color: overlayColor,
                      textShadow: showBgBox ? 'none' : '0 2px 6px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,1)',
                    }}
                  >
                    {displayMode !== 'translated' && activeCue.words && activeCue.words.length > 1 && segmentMode !== 'word' ? (
                      activeCue.words.map((w, idx) => {
                        const isActive = activeWordText === w.word;
                        return (
                          <span
                            key={idx}
                            style={{ color: isActive ? highlightColor : overlayColor }}
                            className="inline-block mr-[0.25em] transition-colors duration-75"
                          >
                            {applyTextCase(w.word, caseMode)}
                          </span>
                        );
                      })
                    ) : (
                      renderedOverlayPrimary
                    )}
                  </div>
                  {renderedOverlaySecondary && (
                    <div
                      className="px-2.5 py-0.5 rounded bg-black/70 text-slate-200 max-w-[90%]"
                      style={{ fontSize: `${Math.max(12, overlaySize * 0.58)}px` }}
                    >
                      {renderedOverlaySecondary}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Overlay Style Controls */}
            <div className="p-3.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono bg-slate-950">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Size</span>
                <input
                  type="range"
                  min={14}
                  max={48}
                  value={overlaySize}
                  onChange={(e) => setOverlaySize(Number(e.target.value))}
                  className="w-20 accent-red-500 cursor-pointer"
                />
                <span className="text-white w-8">{overlaySize}px</span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Color</span>
                <input
                  type="color"
                  value={overlayColor}
                  onChange={(e) => setOverlayColor(e.target.value)}
                  className="w-6 h-6 rounded bg-transparent border border-slate-700 cursor-pointer"
                  title="Text Color"
                />
                <input
                  type="color"
                  value={highlightColor}
                  onChange={(e) => setHighlightColor(e.target.value)}
                  className="w-6 h-6 rounded bg-transparent border border-slate-700 cursor-pointer"
                  title="Highlight Color"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowBgBox((b) => !b)}
                className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                  showBgBox
                    ? 'bg-red-600/20 border-red-500/40 text-red-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
              >
                BG Box: {showBgBox ? 'ON' : 'OFF'}
              </button>

              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
                {(['top', 'middle', 'bottom'] as VerticalPos[]).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setVerticalPos(pos)}
                    className={`px-2 py-0.5 rounded text-[10px] uppercase cursor-pointer ${
                      verticalPos === pos ? 'bg-red-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Step 1: Clean Direct Generator (No tabs, No extra lines, FontMotions branded) */}
          <div className="rounded-3xl border border-slate-700/60 bg-slate-950/92 shadow-2xl p-4 sm:p-5 space-y-4">
            <h2 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-red-400" />
              <span>Step 1: Generate Subtitles</span>
            </h2>

            {/* Quick Video Spoken Language Picker */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase font-bold text-slate-400">
                Video Spoken Language
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { code: 'hi', label: 'Hindi' },
                  { code: 'gu', label: 'Gujarati' },
                  { code: 'en', label: 'English' },
                  { code: 'auto', label: 'Auto' },
                ].map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setSourceLang(lang.code)}
                    className={`py-1.5 rounded-lg text-[11px] font-mono font-bold border transition-all cursor-pointer ${
                      sourceLang === lang.code
                        ? 'bg-red-600 text-white border-red-500/60 shadow-sm'
                        : 'bg-slate-900 text-slate-300 border-slate-700/80 hover:text-white hover:border-slate-600'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Branded Model Selector */}
            <div className="relative z-40">
              <CustomDropdown
                labelPrefix="Model:"
                options={modelOptions}
                value={engineModel}
                onChange={(val) => setEngineModel(val as WhisperModelId)}
                searchable={false}
                className="w-full"
              />
            </div>

            <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer select-none px-1">
              <input
                type="checkbox"
                checked={directEnglish}
                onChange={(e) => setDirectEnglish(e.target.checked)}
                className="accent-red-500 rounded cursor-pointer"
              />
              <span>Direct audio → <strong className="text-white">English subtitles</strong></span>
            </label>

            {isProcessing && (
              <div className="space-y-1.5 p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-300 truncate pr-2">{statusText || 'Processing...'}</span>
                  <span className="text-red-400 font-bold shrink-0">{progress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-300"
                    style={{ width: `${Math.max(4, progress)}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleGenerateSubtitles}
                className="flex-1 h-10 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-red-600/20 cursor-pointer transition-all"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating Subtitles...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Subtitles</span>
                  </>
                )}
              </button>

              {isProcessing && (
                <button
                  type="button"
                  onClick={handleCancelGenerate}
                  className="h-10 px-3.5 rounded-xl bg-slate-900 hover:bg-rose-950/60 border border-slate-700 text-rose-300 text-xs font-mono font-bold cursor-pointer shrink-0"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Mode, Translate, Download, Cue Timeline */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-3xl border border-slate-700/60 bg-slate-950/92 shadow-2xl p-4 sm:p-5 space-y-4">
            {/* Step 2: Subtitle Mode & Case */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 relative z-40">
                <h2 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-red-400" />
                  <span>Step 2: Subtitle Mode &amp; Case</span>
                </h2>
                <div className="w-44">
                  <CustomDropdown
                    labelPrefix="Case:"
                    options={caseModeOptions}
                    value={caseMode}
                    onChange={(val) => setCaseMode(val as TextCaseMode)}
                    searchable={false}
                    alignRight={true}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
                <button
                  type="button"
                  onClick={() => setSegmentMode('word')}
                  className={`py-2 px-2 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition-all ${
                    segmentMode === 'word' ? 'bg-red-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Word by Word
                </button>
                <button
                  type="button"
                  onClick={() => setSegmentMode('sentence')}
                  className={`py-2 px-2 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition-all ${
                    segmentMode === 'sentence' ? 'bg-red-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Sentence
                </button>
                <button
                  type="button"
                  onClick={() => setSegmentMode('custom')}
                  className={`py-2 px-2 rounded-lg text-[11px] font-mono font-bold cursor-pointer transition-all ${
                    segmentMode === 'custom' ? 'bg-red-600 text-white shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Custom
                </button>
              </div>

              {segmentMode === 'custom' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] font-mono">
                  <label className="space-y-1">
                    <span className="text-slate-400 flex justify-between">
                      <span>Words / Cue</span>
                      <strong className="text-white">{customWordsPerCue}</strong>
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={15}
                      value={customWordsPerCue}
                      onChange={(e) => setCustomWordsPerCue(Number(e.target.value))}
                      className="w-full accent-red-500 cursor-pointer"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-slate-400 flex justify-between">
                      <span>Max Chars</span>
                      <strong className="text-white">{customMaxChars}</strong>
                    </span>
                    <input
                      type="range"
                      min={10}
                      max={90}
                      value={customMaxChars}
                      onChange={(e) => setCustomMaxChars(Number(e.target.value))}
                      className="w-full accent-red-500 cursor-pointer"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-slate-400 flex justify-between">
                      <span>Max Duration</span>
                      <strong className="text-white">{customMaxDuration.toFixed(1)}s</strong>
                    </span>
                    <input
                      type="range"
                      min={0.8}
                      max={8}
                      step={0.2}
                      value={customMaxDuration}
                      onChange={(e) => setCustomMaxDuration(Number(e.target.value))}
                      className="w-full accent-red-500 cursor-pointer"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Step 3: Translate */}
            <div className="pt-3 border-t border-slate-800 space-y-3">
              <h2 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                <Languages className="w-4 h-4 text-red-400" />
                <span>Step 3: Translate (Any Language → Any)</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-11 gap-2 items-center relative z-30">
                <div className="sm:col-span-5">
                  <CustomDropdown
                    labelPrefix="From:"
                    options={sourceLangOptions}
                    value={sourceLang}
                    onChange={setSourceLang}
                    searchable={true}
                    searchPlaceholder="Search language..."
                    itemLabel="languages"
                    className="w-full"
                  />
                </div>

                <div className="hidden sm:flex sm:col-span-1 justify-center text-red-400">
                  <ArrowRight className="w-4 h-4" />
                </div>

                <div className="sm:col-span-5">
                  <CustomDropdown
                    labelPrefix="To:"
                    options={targetLangOptions}
                    value={targetLang}
                    onChange={setTargetLang}
                    searchable={true}
                    searchPlaceholder="Search language..."
                    itemLabel="languages"
                    alignRight={true}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isTranslating || cues.length === 0}
                  onClick={handleTranslate}
                  className="flex-1 h-10 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-red-600/20 cursor-pointer transition-all"
                >
                  {isTranslating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Translating {translateProgress.done}/{translateProgress.total}...</span>
                    </>
                  ) : (
                    <>
                      <Languages className="w-4 h-4" />
                      <span>Translate All Subtitles</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-900 border border-slate-800 h-10">
                  {(['translated', 'original', 'bilingual'] as DisplayMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDisplayMode(m)}
                      className={`px-2.5 h-full rounded-lg text-[10px] font-mono font-bold capitalize cursor-pointer ${
                        displayMode === m ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {m === 'bilingual' ? 'Both' : m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 4: Download Subtitles (.SRT / .VTT / .TXT / AE .JSX) */}
            <div className="pt-3 border-t border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                  <Download className="w-4 h-4 text-red-400" />
                  <span>Step 4: Download Subtitles</span>
                </h2>
                <span className="text-[11px] font-mono text-slate-400">{cues.length} lines</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['srt', 'vtt', 'txt', 'jsx'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    disabled={cues.length === 0}
                    onClick={() => handleExport(fmt)}
                    className={`h-9 rounded-xl border text-[11px] font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-40 ${
                      fmt === 'jsx'
                        ? 'bg-red-600/20 hover:bg-red-600/35 border-red-500/40 text-red-200'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-white'
                    }`}
                  >
                    {exportSuccess === fmt ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-red-400" />
                    )}
                    <span>{fmt === 'jsx' ? 'AE .JSX' : `.${fmt.toUpperCase()}`}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Editable Subtitle Timeline */}
          <div className="rounded-3xl border border-slate-700/60 bg-slate-950/92 shadow-2xl overflow-hidden flex flex-col max-h-[500px]">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-950">
              <span className="text-xs font-mono font-bold text-white">
                Editable Subtitle Timeline ({cues.length})
              </span>
              <div className="flex items-center gap-2">
                {cues.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setBaseCues([]);
                      setCues([]);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-rose-950/50 border border-slate-700 text-rose-400 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={addCue}
                  className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Line</span>
                </button>
              </div>
            </div>

            <div className="p-3 overflow-y-auto space-y-2.5 flex-1">
              {cues.length > 0 ? (
                cues.map((cue, idx) => {
                  const isActive = activeCue?.id === cue.id;
                  return (
                    <div
                      key={cue.id}
                      onClick={() => seekTo(cue.start)}
                      className={`p-3 rounded-xl border space-y-2 cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-red-950/35 border-red-500/60'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded bg-slate-950 text-red-400 font-bold">
                            #{idx + 1}
                          </span>
                          <input
                            type="number"
                            step={0.1}
                            value={cue.start}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => updateCueField(cue.id, 'start', Number(e.target.value) || 0)}
                            className="w-16 px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-white text-center"
                          />
                          <span className="text-slate-500">→</span>
                          <input
                            type="number"
                            step={0.1}
                            value={cue.end}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => updateCueField(cue.id, 'end', Number(e.target.value) || 0)}
                            className="w-16 px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-white text-center"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteCue(cue.id);
                          }}
                          className="p-1 rounded text-slate-500 hover:text-rose-400 cursor-pointer"
                          title="Delete line"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={cue.text}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => updateCueField(cue.id, 'text', e.target.value)}
                        placeholder="Original text..."
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-red-500/60"
                      />

                      {cue.translatedText !== undefined && (
                        <input
                          type="text"
                          value={cue.translatedText}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => updateCueField(cue.id, 'translatedText', e.target.value)}
                          placeholder="Translated text..."
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-red-500/30 text-xs text-amber-200 focus:outline-none focus:border-red-500"
                        />
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="py-12 text-center space-y-2">
                  <Subtitles className="w-7 h-7 text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-400">Upload a video and click <strong className="text-white">Generate Subtitles</strong>.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubtitleStudioPage;
