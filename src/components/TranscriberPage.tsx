import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  FileText,
  Upload,
  Languages,
  Download,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  Sparkles,
  Clapperboard,
  RotateCcw,
  ArrowRight,
  AlignLeft,
  List,
  Clock,
} from 'lucide-react';
import { CustomDropdown, DropdownOption } from './CustomDropdown';
import {
  SubtitleCue,
  WhisperModelId,
  SUBTITLE_LANGUAGES,
  TARGET_LANGUAGES,
  extractAudio16kMono,
  splitIntoSpeechSegments,
  whisperOutputToCues,
  translateCues,
  formatTimeShort,
  triggerFileDownload,
} from '../utils/subtitleUtils';

interface TranscriberPageProps {
  onProcessingChange?: (processing: boolean) => void;
}

type TranscriptFormat = 'paragraph' | 'lines' | 'timestamps';

function formatCuesAsText(cues: SubtitleCue[], mode: TranscriptFormat, translated = false): string {
  if (cues.length === 0) return '';
  const pick = (c: SubtitleCue) => (translated ? c.translatedText || c.text : c.text).trim();

  if (mode === 'paragraph') {
    return cues
      .map(pick)
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  if (mode === 'timestamps') {
    return cues
      .filter((c) => pick(c))
      .map((c) => `[${formatTimeShort(c.start)}] ${pick(c)}`)
      .join('\n');
  }
  return cues
    .map(pick)
    .filter(Boolean)
    .join('\n');
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export const TranscriberPage: React.FC<TranscriberPageProps> = ({ onProcessingChange }) => {
  // Media upload state
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [isAudioOnly, setIsAudioOnly] = useState<boolean>(false);
  const [mediaDuration, setMediaDuration] = useState<number>(12);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Transcription settings & results
  const [sourceLang, setSourceLang] = useState<string>('auto');
  const [targetLang, setTargetLang] = useState<string>('en');
  const [engineModel, setEngineModel] = useState<WhisperModelId>('onnx-community/whisper-small');
  const [formatMode, setFormatMode] = useState<TranscriptFormat>('paragraph');

  const [rawCues, setRawCues] = useState<SubtitleCue[]>([]);
  const [transcriptText, setTranscriptText] = useState<string>('');
  const [translatedText, setTranslatedText] = useState<string>('');

  // Processing state (persists in background when switching tabs)
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'info' | 'error' | 'success'; text: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<'original' | 'translated' | null>(null);

  const workerRef = useRef<Worker | null>(null);

  // Notify navbar pulsing dot when processing runs in background
  useEffect(() => {
    onProcessingChange?.(isTranscribing || isTranslating);
  }, [isTranscribing, isTranslating, onProcessingChange]);

  // Revoke object URL on actual unload / media change
  useEffect(() => {
    return () => {
      if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    };
  }, [mediaUrl]);

  // Cleanup worker only on actual page unload
  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  // Reformat transcript cleanly when switching Paragraph / Line by Line / With Timestamps
  useEffect(() => {
    if (rawCues.length > 0) {
      setTranscriptText(formatCuesAsText(rawCues, formatMode, false));
      if (rawCues.some((c) => c.translatedText)) {
        setTranslatedText(formatCuesAsText(rawCues, formatMode, true));
      }
    }
  }, [formatMode]);

  const modelOptions: DropdownOption[] = useMemo(
    () => [
      { value: 'onnx-community/whisper-small', label: 'FontMotions Small', sublabel: 'Best Accuracy · Hindi / Gujarati / EN' },
      { value: 'onnx-community/whisper-base', label: 'FontMotions Base', sublabel: 'Balanced · Faster' },
      { value: 'onnx-community/whisper-tiny', label: 'FontMotions Tiny', sublabel: 'Fastest' },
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

  const handleMediaSelect = (file: File | null) => {
    if (!file) return;
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    const url = URL.createObjectURL(file);
    setMediaFile(file);
    setMediaUrl(url);
    setIsAudioOnly(file.type.startsWith('audio/'));
    setStatusMsg({
      type: 'success',
      text: `Loaded "${file.name}" (${(file.size / (1024 * 1024)).toFixed(1)} MB)`,
    });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type.startsWith('video/') || file.type.startsWith('audio/'))) {
      handleMediaSelect(file);
    }
  };

  const handleCancel = () => {
    workerRef.current?.terminate();
    workerRef.current = null;
    setIsTranscribing(false);
    setProgress(0);
    setStatusText('');
    setStatusMsg({ type: 'info', text: 'Transcription cancelled.' });
  };

  const handleTranscribe = async () => {
    if (!mediaFile) {
      setStatusMsg({ type: 'error', text: 'Please upload a video or audio file first.' });
      return;
    }

    try {
      setIsTranscribing(true);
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
              reject(new Error('No clear speech detected. Try selecting the spoken language explicitly.'));
              return;
            }
            setRawCues(generated);
            setTranscriptText(formatCuesAsText(generated, formatMode, false));
            setTranslatedText('');
            setStatusMsg({
              type: 'success',
              text: `Transcription complete! (${countWords(formatCuesAsText(generated, 'paragraph', false))} words)`,
            });
            resolve();
          } else if (msg.type === 'error') {
            reject(new Error(msg.error || 'Transcription failed.'));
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
            task: 'transcribe',
          },
          transferables
        );
      });
    } catch (err: any) {
      setStatusMsg({
        type: 'error',
        text: err?.message || 'Could not transcribe audio. Try FontMotions Base or Tiny.',
      });
    } finally {
      setIsTranscribing(false);
      setProgress(0);
      setStatusText('');
    }
  };

  const handleTranslate = async () => {
    const cleanSource = transcriptText.trim();
    if (!cleanSource) {
      setStatusMsg({ type: 'error', text: 'Transcribe a video or enter text first before translating.' });
      return;
    }

    try {
      setIsTranslating(true);
      const tgtLabel = TARGET_LANGUAGES.find((l) => l.code === targetLang)?.label || targetLang;
      setStatusMsg({ type: 'info', text: `Translating text to ${tgtLabel}...` });

      // Build clean lines to translate (preserves user edits & respects timestamp/line structure)
      const cuesToTranslate: SubtitleCue[] =
        rawCues.length > 0 && cleanSource === formatCuesAsText(rawCues, formatMode, false).trim()
          ? rawCues
          : cleanSource
              .split(/\n+/)
              .map((line, i) => ({
                id: `line-${i}`,
                start: i * 2,
                end: (i + 1) * 2,
                text: line.replace(/^\[\d{2}:\d{2}\.\d\]\s*/, '').trim(),
              }))
              .filter((c) => c.text);

      const translatedCues = await translateCues(cuesToTranslate, sourceLang, targetLang);

      if (rawCues.length > 0 && cuesToTranslate.length === rawCues.length) {
        setRawCues(translatedCues);
        setTranslatedText(formatCuesAsText(translatedCues, formatMode, true));
      } else {
        setTranslatedText(
          translatedCues.map((c) => (c.translatedText || c.text).trim()).join(formatMode === 'paragraph' ? ' ' : '\n')
        );
      }

      setStatusMsg({ type: 'success', text: `Translated successfully into ${tgtLabel}!` });
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || 'Translation failed. Please retry.' });
    } finally {
      setIsTranslating(false);
    }
  };

  const handleCopy = (key: 'original' | 'translated', content: string) => {
    if (!content.trim()) return;
    navigator.clipboard.writeText(content);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const handleDownloadTxt = (content: string, suffix: string) => {
    if (!content.trim()) return;
    const baseName = mediaFile ? mediaFile.name.replace(/\.[^/.]+$/, '') : 'fontmotions-transcript';
    triggerFileDownload(`${baseName}-${suffix}.txt`, content);
  };

  const handleClearAll = () => {
    setRawCues([]);
    setTranscriptText('');
    setTranslatedText('');
    setStatusMsg(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 relative z-10">
      {/* Header Banner */}
      <div className="rounded-3xl p-5 sm:p-6 border border-slate-700/60 bg-slate-950/92 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/15 border border-red-500/30 text-red-300 text-[11px] font-mono font-bold">
              <FileText className="w-3.5 h-3.5" />
              <span>FONTMOTIONS TRANSCRIBER</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Video to Text Transcriber &amp; Translator
            </h1>
          </div>

          {(transcriptText || translatedText) && (
            <button
              type="button"
              onClick={handleClearAll}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-rose-950/50 border border-slate-700 text-xs font-mono font-bold text-rose-300 flex items-center gap-1.5 cursor-pointer self-start sm:self-center"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Text</span>
            </button>
          )}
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
        {/* LEFT COLUMN: Video Upload + Transcribe Controls */}
        <div className="lg:col-span-5 space-y-5">
          {/* Upload & Player Card */}
          <div className="rounded-3xl border border-slate-700/60 bg-slate-950/92 shadow-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-white truncate">
                <Clapperboard className="w-4 h-4 text-red-400 shrink-0" />
                <span className="truncate">{mediaFile ? mediaFile.name : 'Upload Video / Audio'}</span>
              </div>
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
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{mediaFile ? 'Change' : 'Choose File'}</span>
              </button>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`bg-black min-h-[240px] flex items-center justify-center transition-colors ${
                isDragging ? 'ring-2 ring-inset ring-red-500 bg-red-950/20' : ''
              }`}
            >
              {mediaUrl ? (
                isAudioOnly ? (
                  <div className="w-full p-8 flex flex-col items-center justify-center gap-4 min-h-[220px]">
                    <div className="w-14 h-14 rounded-2xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400">
                      <FileText className="w-7 h-7" />
                    </div>
                    <audio
                      src={mediaUrl}
                      controls
                      className="w-full"
                      onLoadedMetadata={(e) => setMediaDuration(e.currentTarget.duration || 12)}
                    />
                  </div>
                ) : (
                  <video
                    src={mediaUrl}
                    controls
                    className="w-full max-h-[320px] object-contain"
                    onLoadedMetadata={(e) => setMediaDuration(e.currentTarget.duration || 12)}
                  />
                )
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-[250px] flex flex-col items-center justify-center gap-3 p-6 text-center cursor-pointer hover:bg-slate-900/40 transition-colors"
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
            </div>
          </div>

          {/* Transcription Controls Card */}
          <div className="rounded-3xl border border-slate-700/60 bg-slate-950/92 shadow-2xl p-4 sm:p-5 space-y-4">
            <h2 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <FileText className="w-4 h-4 text-red-400" />
              <span>Transcribe Settings</span>
            </h2>

            {/* Quick Spoken Language Picker */}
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

            {/* Full Spoken Language Dropdown */}
            <div className="relative z-40">
              <CustomDropdown
                labelPrefix="Language:"
                options={sourceLangOptions}
                value={sourceLang}
                onChange={setSourceLang}
                searchable={true}
                searchPlaceholder="Search spoken language..."
                itemLabel="languages"
                className="w-full"
              />
            </div>

            {/* Branded Model Selector */}
            <div className="relative z-30">
              <CustomDropdown
                labelPrefix="Model:"
                options={modelOptions}
                value={engineModel}
                onChange={(val) => setEngineModel(val as WhisperModelId)}
                searchable={false}
                className="w-full"
              />
            </div>

            {isTranscribing && (
              <div className="space-y-1.5 p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-300 truncate pr-2">{statusText || 'Transcribing...'}</span>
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
                disabled={isTranscribing}
                onClick={handleTranscribe}
                className="flex-1 h-10 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-red-600/20 cursor-pointer transition-all"
              >
                {isTranscribing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Transcribing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Transcribe Video to Text</span>
                  </>
                )}
              </button>

              {isTranscribing && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="h-10 px-3.5 rounded-xl bg-slate-900 hover:bg-rose-950/60 border border-slate-700 text-rose-300 text-xs font-mono font-bold cursor-pointer shrink-0"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Clean Transcript Output + Any-Language Translation */}
        <div className="lg:col-span-7 space-y-5">
          {/* Transcript Output Card */}
          <div className="rounded-3xl border border-slate-700/60 bg-slate-950/92 shadow-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white font-mono">Transcribed Text</h2>
                <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-300">
                  {countWords(transcriptText)} words · {transcriptText.length} chars
                </span>
              </div>

              {/* Format Switcher */}
              <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-900 border border-slate-800">
                <button
                  type="button"
                  onClick={() => setFormatMode('paragraph')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer ${
                    formatMode === 'paragraph' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <AlignLeft className="w-3 h-3" />
                  <span>Paragraph</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormatMode('lines')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer ${
                    formatMode === 'lines' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <List className="w-3 h-3" />
                  <span>Lines</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormatMode('timestamps')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer ${
                    formatMode === 'timestamps' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  <span>Time</span>
                </button>
              </div>
            </div>

            <textarea
              rows={9}
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              placeholder="Upload a video and click 'Transcribe Video to Text' — or paste any text here to translate..."
              className="w-full p-4 rounded-2xl bg-slate-900/90 border border-slate-800 focus:border-red-500/70 text-sm text-slate-100 placeholder-slate-500 leading-relaxed focus:outline-none resize-y"
            />

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                disabled={!transcriptText.trim()}
                onClick={() => handleCopy('original', transcriptText)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 disabled:opacity-40 text-xs font-mono font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                {copiedKey === 'original' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-red-400" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!transcriptText.trim()}
                onClick={() => handleDownloadTxt(transcriptText, 'transcript')}
                className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 text-xs font-mono font-bold text-white flex items-center gap-1.5 shadow-md shadow-red-600/20 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .TXT</span>
              </button>
            </div>
          </div>

          {/* Any-Language Translation Card */}
          <div className="rounded-3xl border border-slate-700/60 bg-slate-950/92 shadow-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                <Languages className="w-4 h-4 text-red-400" />
                <span>Translate Text (Any Language → Any)</span>
              </h2>
              {translatedText && (
                <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-300">
                  {countWords(translatedText)} words · {translatedText.length} chars
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center relative z-20">
              <div className="sm:col-span-7">
                <CustomDropdown
                  labelPrefix="To:"
                  options={targetLangOptions}
                  value={targetLang}
                  onChange={setTargetLang}
                  searchable={true}
                  searchPlaceholder="Search language..."
                  itemLabel="languages"
                  className="w-full"
                />
              </div>

              <button
                type="button"
                disabled={isTranslating || !transcriptText.trim()}
                onClick={handleTranslate}
                className="sm:col-span-5 h-9 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-45 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-red-600/20 cursor-pointer transition-all"
              >
                {isTranslating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Translating...</span>
                  </>
                ) : (
                  <>
                    <span>Translate</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

            <textarea
              rows={7}
              value={translatedText}
              onChange={(e) => setTranslatedText(e.target.value)}
              placeholder="Your translated text will appear here..."
              className="w-full p-4 rounded-2xl bg-slate-900/90 border border-red-500/25 focus:border-red-500/70 text-sm text-amber-100 placeholder-slate-500 leading-relaxed focus:outline-none resize-y"
            />

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                disabled={!translatedText.trim()}
                onClick={() => handleCopy('translated', translatedText)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 disabled:opacity-40 text-xs font-mono font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                {copiedKey === 'translated' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-red-400" />
                    <span>Copy Translation</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!translatedText.trim()}
                onClick={() => handleDownloadTxt(translatedText, `translated-${targetLang}`)}
                className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 text-xs font-mono font-bold text-white flex items-center gap-1.5 shadow-md shadow-red-600/20 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .TXT</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TranscriberPage;
