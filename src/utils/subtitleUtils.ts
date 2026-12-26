export interface SubtitleWord {
  word: string;
  start: number;
  end: number;
}

export interface SubtitleCue {
  id: string;
  start: number;
  end: number;
  text: string;
  translatedText?: string;
  words?: SubtitleWord[];
}

export type SegmentMode = 'word' | 'sentence' | 'custom';
export type TextCaseMode = 'original' | 'upper' | 'lower' | 'title';
export type WhisperModelId =
  | 'onnx-community/whisper-small'
  | 'onnx-community/whisper-base'
  | 'onnx-community/whisper-tiny';

export interface SpeechSegment {
  audio: Float32Array;
  startOffset: number;
  endOffset: number;
}

export interface LanguageOption {
  code: string;
  label: string;
  speechCode: string;
}

export const SUBTITLE_LANGUAGES: LanguageOption[] = [
  { code: 'auto', label: 'Auto Detect', speechCode: 'en-US' },
  { code: 'en', label: 'English', speechCode: 'en-US' },
  { code: 'hi', label: 'Hindi (हिन्दी)', speechCode: 'hi-IN' },
  { code: 'gu', label: 'Gujarati (ગુજરાતી)', speechCode: 'gu-IN' },
  { code: 'mr', label: 'Marathi (मराठी)', speechCode: 'mr-IN' },
  { code: 'ta', label: 'Tamil (தமிழ்)', speechCode: 'ta-IN' },
  { code: 'te', label: 'Telugu (తెలుగు)', speechCode: 'te-IN' },
  { code: 'bn', label: 'Bengali (বাংলা)', speechCode: 'bn-IN' },
  { code: 'pa', label: 'Punjabi (ਪੰਜਾਬੀ)', speechCode: 'pa-IN' },
  { code: 'kn', label: 'Kannada (ಕನ್ನಡ)', speechCode: 'kn-IN' },
  { code: 'ml', label: 'Malayalam (മലയാളം)', speechCode: 'ml-IN' },
  { code: 'ur', label: 'Urdu (اردو)', speechCode: 'ur-PK' },
  { code: 'es', label: 'Spanish (Español)', speechCode: 'es-ES' },
  { code: 'fr', label: 'French (Français)', speechCode: 'fr-FR' },
  { code: 'de', label: 'German (Deutsch)', speechCode: 'de-DE' },
  { code: 'it', label: 'Italian (Italiano)', speechCode: 'it-IT' },
  { code: 'pt', label: 'Portuguese (Português)', speechCode: 'pt-BR' },
  { code: 'ru', label: 'Russian (Русский)', speechCode: 'ru-RU' },
  { code: 'ja', label: 'Japanese (日本語)', speechCode: 'ja-JP' },
  { code: 'ko', label: 'Korean (한국어)', speechCode: 'ko-KR' },
  { code: 'zh-CN', label: 'Chinese (Simplified)', speechCode: 'zh-CN' },
  { code: 'zh-TW', label: 'Chinese (Traditional)', speechCode: 'zh-TW' },
  { code: 'ar', label: 'Arabic (العربية)', speechCode: 'ar-SA' },
  { code: 'tr', label: 'Turkish (Türkçe)', speechCode: 'tr-TR' },
  { code: 'id', label: 'Indonesian', speechCode: 'id-ID' },
  { code: 'vi', label: 'Vietnamese', speechCode: 'vi-VN' },
  { code: 'th', label: 'Thai (ไทย)', speechCode: 'th-TH' },
  { code: 'nl', label: 'Dutch (Nederlands)', speechCode: 'nl-NL' },
  { code: 'pl', label: 'Polish (Polski)', speechCode: 'pl-PL' },
  { code: 'uk', label: 'Ukrainian (Українська)', speechCode: 'uk-UA' },
  { code: 'fa', label: 'Persian (فارسی)', speechCode: 'fa-IR' },
];

export const TARGET_LANGUAGES = SUBTITLE_LANGUAGES.filter((l) => l.code !== 'auto');

export function formatTimeSRT(seconds: number): string {
  const totalMs = Math.max(0, Math.round(seconds * 1000));
  const h = Math.floor(totalMs / 3600000);
  const m = Math.floor((totalMs % 3600000) / 60000);
  const s = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export function formatTimeVTT(seconds: number): string {
  return formatTimeSRT(seconds).replace(',', '.');
}

export function formatTimeShort(seconds: number): string {
  const safe = Math.max(0, seconds);
  const m = Math.floor(safe / 60);
  const s = Math.floor(safe % 60);
  const ds = Math.floor((safe - Math.floor(safe)) * 10);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${ds}`;
}

export function applyTextCase(text: string, mode: TextCaseMode): string {
  if (mode === 'upper') return text.toUpperCase();
  if (mode === 'lower') return text.toLowerCase();
  if (mode === 'title') {
    return text.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return text;
}

function parseTimestamp(str: string): number {
  const clean = str.trim().replace(',', '.');
  const parts = clean.split(':').map(Number);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return Number(clean) || 0;
}

/**
 * Parses SRT or WebVTT file content into SubtitleCue[]
 */
export function parseSubtitleFile(content: string): SubtitleCue[] {
  const normalized = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  const blocks = normalized.replace(/^WEBVTT[^\n]*\n+/, '').split(/\n{2,}/);
  const cues: SubtitleCue[] = [];

  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) continue;

    const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeLineIdx === -1) continue;

    const [rawStart, rawEnd] = lines[timeLineIdx].split('-->').map((s) => s.trim().split(' ')[0]);
    const start = parseTimestamp(rawStart);
    const end = Math.max(start + 0.15, parseTimestamp(rawEnd));
    const text = lines
      .slice(timeLineIdx + 1)
      .join(' ')
      .replace(/<[^>]+>/g, '')
      .trim();

    if (text) {
      cues.push({
        id: `cue-${cues.length + 1}-${Math.random().toString(36).slice(2, 6)}`,
        start,
        end,
        text,
      });
    }
  }

  return cues;
}

/**
 * Distributes plain pasted text/script evenly across a given duration.
 */
export function cuesFromPlainText(rawText: string, totalDurationSec = 15): SubtitleCue[] {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];
  const totalWords = lines.reduce((acc, l) => acc + l.split(/\s+/).filter(Boolean).length, 0) || 1;
  const duration = Math.max(totalDurationSec, lines.length * 1.2);

  let cursor = 0;
  return lines.map((line, i) => {
    const wordCount = line.split(/\s+/).filter(Boolean).length || 1;
    const segDur = Math.max(0.8, (wordCount / totalWords) * duration);
    const start = cursor;
    const end = i === lines.length - 1 ? Math.max(start + 0.8, duration) : start + segDur;
    cursor = end;
    return {
      id: `script-${i + 1}-${Math.random().toString(36).slice(2, 6)}`,
      start: Number(start.toFixed(2)),
      end: Number(end.toFixed(2)),
      text: line,
    };
  });
}

/**
 * Flattens cues into timestamped words (preserving exact word timestamps when available).
 */
function flattenToWords(cues: SubtitleCue[]): SubtitleWord[] {
  const result: SubtitleWord[] = [];
  for (const cue of cues) {
    const sourceText = cue.text.trim();
    if (!sourceText) continue;

    if (cue.words && cue.words.length > 0) {
      result.push(...cue.words);
      continue;
    }

    const tokens = sourceText.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;
    const dur = Math.max(0.2, cue.end - cue.start);
    const totalChars = tokens.reduce((acc, w) => acc + Math.max(1, w.length), 0);
    let cursor = cue.start;

    tokens.forEach((w, idx) => {
      const weight = Math.max(1, w.length) / totalChars;
      const wDur = dur * weight;
      const end = idx === tokens.length - 1 ? cue.end : cursor + wDur;
      result.push({ word: w, start: cursor, end });
      cursor = end;
    });
  }
  return result;
}

/**
 * Re-segments subtitle cues into Word-by-Word, Sentence-by-Sentence, or Custom chunks,
 * preserving translatedText cleanly when switching modes.
 */
export function resegmentCues(
  sourceCues: SubtitleCue[],
  mode: SegmentMode,
  customWordsPerCue = 3,
  customMaxChars = 36,
  customMaxDuration = 3.5
): SubtitleCue[] {
  if (sourceCues.length === 0) return [];

  const buildChunks = (inputWords: SubtitleWord[]): SubtitleWord[][] => {
    const chunks: SubtitleWord[][] = [];
    if (mode === 'word') {
      for (const w of inputWords) chunks.push([w]);
    } else if (mode === 'sentence') {
      let current: SubtitleWord[] = [];
      for (const w of inputWords) {
        current.push(w);
        const endsSentence = /[.!?।|;]$/.test(w.word);
        const tooLong = current.length >= 16 || current.map((x) => x.word).join(' ').length >= 78;
        if (endsSentence || tooLong) {
          chunks.push(current);
          current = [];
        }
      }
      if (current.length > 0) chunks.push(current);
    } else {
      const maxWords = Math.max(1, Math.min(20, customWordsPerCue));
      const maxChars = Math.max(8, Math.min(120, customMaxChars));
      const maxDur = Math.max(0.5, Math.min(15, customMaxDuration));
      let current: SubtitleWord[] = [];

      for (const w of inputWords) {
        const nextText = [...current.map((x) => x.word), w.word].join(' ');
        const nextDur = current.length > 0 ? w.end - current[0].start : w.end - w.start;

        if (
          current.length > 0 &&
          (current.length >= maxWords || nextText.length > maxChars || nextDur > maxDur)
        ) {
          chunks.push(current);
          current = [];
        }
        current.push(w);
      }
      if (current.length > 0) chunks.push(current);
    }
    return chunks;
  };

  const words = flattenToWords(sourceCues);
  if (words.length === 0) return sourceCues;

  const chunks = buildChunks(words);

  // Also preserve translatedText proportionally if the source cues had translations
  const hasAnyTranslation = sourceCues.some((c) => c.translatedText && c.translatedText.trim());
  let translatedWords: SubtitleWord[] = [];
  if (hasAnyTranslation) {
    const transCues: SubtitleCue[] = sourceCues.map((c) => ({
      ...c,
      text: (c.translatedText || c.text).trim(),
      words: undefined,
    }));
    translatedWords = flattenToWords(transCues);
  }

  return chunks.map((grp, i) => {
    const start = Number(grp[0].start.toFixed(2));
    const end = Number(Math.max(grp[0].start + 0.15, grp[grp.length - 1].end).toFixed(2));

    let translatedText: string | undefined;
    if (hasAnyTranslation && translatedWords.length > 0) {
      const matched = translatedWords.filter((tw) => {
        const mid = (tw.start + tw.end) / 2;
        return mid >= start - 0.05 && mid <= end + 0.05;
      });
      if (matched.length > 0) {
        translatedText = matched.map((m) => m.word).join(' ');
      } else {
        // Nearest translation word fallback so no cue turns blank in word-by-word mode
        const targetMid = (start + end) / 2;
        let nearest = translatedWords[0];
        let bestDist = Infinity;
        for (const tw of translatedWords) {
          const d = Math.abs((tw.start + tw.end) / 2 - targetMid);
          if (d < bestDist) {
            bestDist = d;
            nearest = tw;
          }
        }
        translatedText = nearest?.word;
      }
    }

    return {
      id: `seg-${mode}-${i + 1}`,
      start,
      end,
      text: grp.map((x) => x.word).join(' '),
      translatedText,
      words: grp,
    };
  });
}

/**
 * Generates SRT content
 */
export function buildSRT(
  cues: SubtitleCue[],
  useTranslated: boolean,
  caseMode: TextCaseMode,
  bilingual = false
): string {
  return (
    cues
      .map((cue, idx) => {
        const orig = applyTextCase(cue.text, caseMode);
        const trans = cue.translatedText ? applyTextCase(cue.translatedText, caseMode) : orig;
        const body = bilingual && cue.translatedText ? `${trans}\n${orig}` : useTranslated ? trans : orig;
        return `${idx + 1}\n${formatTimeSRT(cue.start)} --> ${formatTimeSRT(cue.end)}\n${body}`;
      })
      .join('\n\n') + '\n'
  );
}

/**
 * Generates WebVTT content
 */
export function buildVTT(
  cues: SubtitleCue[],
  useTranslated: boolean,
  caseMode: TextCaseMode,
  bilingual = false
): string {
  const body = cues
    .map((cue, idx) => {
      const orig = applyTextCase(cue.text, caseMode);
      const trans = cue.translatedText ? applyTextCase(cue.translatedText, caseMode) : orig;
      const text = bilingual && cue.translatedText ? `${trans}\n${orig}` : useTranslated ? trans : orig;
      return `${idx + 1}\n${formatTimeVTT(cue.start)} --> ${formatTimeVTT(cue.end)}\n${text}`;
    })
    .join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}

/**
 * Generates plain transcript text
 */
export function buildTXT(
  cues: SubtitleCue[],
  useTranslated: boolean,
  caseMode: TextCaseMode,
  bilingual = false
): string {
  return cues
    .map((cue) => {
      const orig = applyTextCase(cue.text, caseMode);
      const trans = cue.translatedText ? applyTextCase(cue.translatedText, caseMode) : orig;
      return bilingual && cue.translatedText ? `${trans}\n(${orig})` : useTranslated ? trans : orig;
    })
    .join('\n');
}

/**
 * Generates a runnable Adobe After Effects .JSX script that creates timed text layers
 * for every subtitle cue in the active composition.
 */
export function buildAfterEffectsJSX(
  cues: SubtitleCue[],
  useTranslated: boolean,
  caseMode: TextCaseMode
): string {
  const items = cues.map((cue) => {
    const raw = useTranslated && cue.translatedText ? cue.translatedText : cue.text;
    return {
      start: Number(cue.start.toFixed(3)),
      end: Number(cue.end.toFixed(3)),
      text: applyTextCase(raw, caseMode),
    };
  });

  return `// FontMotions — Auto Subtitle Importer for Adobe After Effects
// How to use: Open your composition in AE -> File -> Scripts -> Run Script File -> Select this .jsx
(function () {
  var comp = app.project.activeItem;
  if (!(comp instanceof CompItem)) {
    alert("Please open/select a Composition first, then run this script.");
    return;
  }

  var subtitles = ${JSON.stringify(items, null, 2)};

  app.beginUndoGroup("FontMotions Auto Subtitles");
  for (var i = 0; i < subtitles.length; i++) {
    var item = subtitles[i];
    var layer = comp.layers.addText(item.text);
    layer.name = "SUB " + (i + 1) + " - " + item.text.slice(0, 20);
    layer.inPoint = item.start;
    layer.outPoint = Math.max(item.start + 0.1, item.end);

    var textProp = layer.property("Source Text");
    var doc = textProp.value;
    doc.fontSize = Math.round(comp.height * 0.055);
    doc.fillColor = [1, 1, 1];
    doc.strokeColor = [0, 0, 0];
    doc.strokeWidth = 4;
    doc.applyStroke = true;
    doc.justification = ParagraphJustification.CENTER_JUSTIFY;
    textProp.setValue(doc);

    layer.property("Position").setValue([comp.width / 2, comp.height * 0.84]);
  }
  app.endUndoGroup();
  alert("Imported " + subtitles.length + " subtitle layers successfully! - FontMotions");
})();
`;
}

export function triggerFileDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  // Include UTF-8 BOM so Hindi/Gujarati/Unicode renders cleanly in Premiere Pro, VLC, Notepad, & After Effects
  const bomContent = content.startsWith('\uFEFF') ? content : `\uFEFF${content}`;
  const blob = new Blob([bomContent], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Decodes any uploaded video or audio file locally in the browser,
 * mixes channels cleanly to mono, removes DC offset, peak-normalizes audio,
 * and splits out silence using energy-based VAD so Whisper never hallucinates on quiet gaps.
 */
export async function extractAudio16kMono(file: File): Promise<Float32Array> {
  const TARGET_SAMPLE_RATE = 16000;
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtx) {
    throw new Error('Your browser does not support Web Audio decoding.');
  }

  const audioCtx = new AudioCtx();
  let decoded: AudioBuffer;
  try {
    decoded = await audioCtx.decodeAudioData(arrayBuffer);
  } catch {
    await audioCtx.close().catch(() => {});
    throw new Error('Could not decode audio track from this file. Try MP4, MP3, WAV, or WEBM.');
  }

  // Resample to 16kHz mono via OfflineAudioContext
  const targetLength = Math.max(1, Math.ceil(decoded.duration * TARGET_SAMPLE_RATE));
  const offlineCtx = new OfflineAudioContext(1, targetLength, TARGET_SAMPLE_RATE);
  const source = offlineCtx.createBufferSource();
  source.buffer = decoded;
  source.connect(offlineCtx.destination);
  source.start(0);

  const rendered = await offlineCtx.startRendering();
  await audioCtx.close().catch(() => {});

  const mono = new Float32Array(rendered.getChannelData(0));

  // Remove DC offset and peak-normalize so quiet speech is crisp for Whisper
  let mean = 0;
  for (let i = 0; i < mono.length; i++) mean += mono[i];
  mean /= Math.max(1, mono.length);

  let peak = 0;
  for (let i = 0; i < mono.length; i++) {
    mono[i] -= mean;
    const abs = Math.abs(mono[i]);
    if (abs > peak) peak = abs;
  }

  if (peak > 0.001) {
    const gain = 0.92 / peak;
    for (let i = 0; i < mono.length; i++) {
      mono[i] *= gain;
    }
  }

  return mono;
}

/**
 * Lightweight energy-based Voice Activity Detection (VAD) that isolates speech
 * chunks and discards long silent sections (prevents Whisper repetition loops!).
 */
export function splitIntoSpeechSegments(audio: Float32Array, sampleRate = 16000): SpeechSegment[] {
  const frameSize = Math.floor(sampleRate * 0.1); // 100ms frames
  const totalFrames = Math.floor(audio.length / frameSize);
  if (totalFrames < 5) {
    return [{ audio, startOffset: 0, endOffset: audio.length / sampleRate }];
  }

  // Compute RMS energy per 100ms frame
  const energies = new Float32Array(totalFrames);
  let maxEnergy = 0;
  for (let f = 0; f < totalFrames; f++) {
    let sumSq = 0;
    const start = f * frameSize;
    for (let i = 0; i < frameSize; i++) {
      const s = audio[start + i];
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / frameSize);
    energies[f] = rms;
    if (rms > maxEnergy) maxEnergy = rms;
  }

  // Adaptive threshold based on 20th percentile noise floor + max energy
  const sorted = Array.from(energies).sort((a, b) => a - b);
  const noiseFloor = sorted[Math.floor(sorted.length * 0.2)] || 0;
  const threshold = Math.max(0.015, noiseFloor * 2.2, maxEnergy * 0.08);

  // Detect raw active frames
  const active: { startF: number; endF: number }[] = [];
  let inSpeech = false;
  let segStart = 0;

  for (let f = 0; f < totalFrames; f++) {
    if (energies[f] >= threshold && !inSpeech) {
      inSpeech = true;
      segStart = f;
    } else if (energies[f] < threshold && inSpeech) {
      inSpeech = false;
      active.push({ startF: segStart, endF: f });
    }
  }
  if (inSpeech) active.push({ startF: segStart, endF: totalFrames });

  if (active.length === 0) {
    // Fallback if audio is consistently quiet/loud music
    return [{ audio, startOffset: 0, endOffset: audio.length / sampleRate }];
  }

  // Merge segments separated by short pauses (< 0.7s = 7 frames) and add 0.3s padding
  const merged: { startF: number; endF: number }[] = [];
  for (const seg of active) {
    const prev = merged[merged.length - 1];
    if (prev && seg.startF - prev.endF <= 7) {
      prev.endF = seg.endF;
    } else {
      merged.push({ ...seg });
    }
  }

  const MAX_FRAMES = 220; // 22 seconds max per chunk
  const finalRanges: { startF: number; endF: number }[] = [];

  for (const seg of merged) {
    // Ignore ultra-short clicks (< 0.25s)
    if (seg.endF - seg.startF < 2) continue;
    let curStart = Math.max(0, seg.startF - 3);
    const paddedEnd = Math.min(totalFrames, seg.endF + 3);

    while (paddedEnd - curStart > MAX_FRAMES) {
      // Split at the quietest frame between 14s and 22s for clean sentence boundaries
      let minF = curStart + 180;
      let minE = Infinity;
      for (let f = curStart + 140; f < Math.min(paddedEnd, curStart + MAX_FRAMES); f++) {
        if (energies[f] < minE) {
          minE = energies[f];
          minF = f;
        }
      }
      finalRanges.push({ startF: curStart, endF: minF });
      curStart = Math.max(0, minF - 1);
    }
    finalRanges.push({ startF: curStart, endF: paddedEnd });
  }

  if (finalRanges.length === 0) {
    return [{ audio, startOffset: 0, endOffset: audio.length / sampleRate }];
  }

  return finalRanges.map((r) => {
    const sIdx = r.startF * frameSize;
    const eIdx = Math.min(audio.length, r.endF * frameSize);
    return {
      audio: audio.slice(sIdx, eIdx),
      startOffset: Number((sIdx / sampleRate).toFixed(2)),
      endOffset: Number((eIdx / sampleRate).toFixed(2)),
    };
  });
}

function normalizeForCompare(str: string): string {
  return str
    .toLowerCase()
    .replace(/[.,!?;:"'()[\]{}।\-_~`♪]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function collapseWordRepetitions(text: string): string {
  const words = text.trim().split(/\s+/);
  if (words.length < 3) return text.trim();

  // Collapse identical word repeating 3+ times in a row (e.g. "hello hello hello hello" -> "hello")
  const out: string[] = [];
  let repeatCount = 1;
  for (let i = 0; i < words.length; i++) {
    const currNorm = normalizeForCompare(words[i]);
    const prevNorm = out.length > 0 ? normalizeForCompare(out[out.length - 1]) : '';
    if (currNorm && currNorm === prevNorm) {
      repeatCount++;
      if (repeatCount >= 3) {
        continue; // Drop 3rd+ consecutive identical hallucinated word
      }
      out.push(words[i]);
    } else {
      repeatCount = 1;
      out.push(words[i]);
    }
  }
  return out.join(' ');
}

function tokenOverlapRatio(a: string, b: string): number {
  const sa = new Set(normalizeForCompare(a).split(' ').filter(Boolean));
  const sb = new Set(normalizeForCompare(b).split(' ').filter(Boolean));
  if (sa.size === 0 || sb.size === 0) return 0;
  let common = 0;
  sa.forEach((t) => {
    if (sb.has(t)) common++;
  });
  return common / Math.min(sa.size, sb.size);
}

const HALLUCINATION_RE = /^(?:\[?\s*(?:music|applause|laughter|silence|noise|blank_audio|inaudible|singing)\s*\]?|♪+|\.+|thank you for watching\.?|thanks for watching\.?|please subscribe\.?)$/i;

/**
 * Cleans Whisper hallucinations, collapses runaway repeated words, removes
 * consecutive duplicate lines, and strips overlapping stride-boundary phrases.
 */
export function cleanAndDeduplicateCues(rawCues: SubtitleCue[]): SubtitleCue[] {
  const cleaned: SubtitleCue[] = [];

  for (const cue of rawCues) {
    let text = (cue.text || '')
      .replace(/\[(?:music|applause|laughter|silence|blank_audio|inaudible)\]/gi, '')
      .replace(/♪+/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!text) continue;
    if (HALLUCINATION_RE.test(text)) continue;

    text = collapseWordRepetitions(text);
    const norm = normalizeForCompare(text);
    if (!norm || norm.length < 1) continue;

    const prev = cleaned[cleaned.length - 1];
    if (prev) {
      const prevNorm = normalizeForCompare(prev.text);

      // 1. Exact duplicate line -> skip (or extend slightly if overlapping silence)
      if (norm === prevNorm) continue;

      // 2. High overlap near-duplicate loop -> skip
      if (
        norm.split(' ').length >= 2 &&
        prevNorm.split(' ').length >= 2 &&
        tokenOverlapRatio(prev.text, text) >= 0.85
      ) {
        continue;
      }

      // 3. Stride-boundary word overlap (end of prev matches start of curr)
      const prevWords = prev.text.split(/\s+/);
      const currWords = text.split(/\s+/);
      let overlap = 0;
      const maxCheck = Math.min(6, prevWords.length, currWords.length);
      for (let k = maxCheck; k >= 1; k--) {
        const tail = normalizeForCompare(prevWords.slice(-k).join(' '));
        const head = normalizeForCompare(currWords.slice(0, k).join(' '));
        if (tail && tail === head) {
          overlap = k;
          break;
        }
      }
      if (overlap > 0 && overlap < currWords.length) {
        text = currWords.slice(overlap).join(' ').trim();
      } else if (overlap === currWords.length) {
        continue;
      }
    }

    if (!text) continue;
    cleaned.push({
      ...cue,
      id: `cue-${cleaned.length + 1}`,
      text,
    });
  }

  return cleaned;
}

/**
 * Converts local Whisper pipeline output ({ chunks, text }) into clean deduplicated SubtitleCue[].
 */
export function whisperOutputToCues(output: any, fallbackDuration = 12): SubtitleCue[] {
  const chunks = Array.isArray(output?.chunks) ? output.chunks : [];
  const raw: SubtitleCue[] = [];

  if (chunks.length > 0) {
    for (let i = 0; i < chunks.length; i++) {
      const ch = chunks[i];
      const text = (ch?.text || '').trim();
      if (!text) continue;
      const rawStart = Array.isArray(ch?.timestamp) ? Number(ch.timestamp[0]) : NaN;
      const rawEnd = Array.isArray(ch?.timestamp) ? Number(ch.timestamp[1]) : NaN;
      const start = Number.isFinite(rawStart)
        ? Math.max(0, rawStart)
        : raw.length > 0
        ? raw[raw.length - 1].end
        : 0;
      const end =
        Number.isFinite(rawEnd) && rawEnd > start
          ? rawEnd
          : Math.max(start + 1.2, fallbackDuration > start ? fallbackDuration : start + 2);
      raw.push({
        id: `ai-${i + 1}-${Date.now()}`,
        start: Number(start.toFixed(2)),
        end: Number(end.toFixed(2)),
        text,
      });
    }
  } else if (typeof output?.text === 'string' && output.text.trim()) {
    raw.push(...cuesFromPlainText(output.text.trim(), fallbackDuration));
  }

  return cleanAndDeduplicateCues(raw);
}

/**
 * Free high-accuracy Google Translate (gtx) endpoint — handles Hindi, Gujarati,
 * Marathi, Tamil, Hinglish, and 100+ languages far better than MyMemory (zero API key).
 */
async function translateWithGoogleFree(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const sl = sourceLang === 'auto' ? 'auto' : sourceLang;
  const tl = targetLang;
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Google translate HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data?.[0])) throw new Error('Unexpected translation payload');
  const joined = data[0]
    .map((segment: any) => (Array.isArray(segment) ? segment[0] || '' : ''))
    .join('')
    .trim();
  if (!joined) throw new Error('Empty Google translate result');
  return joined;
}

/**
 * Translates text using Google Translate gtx first, falling back to MyMemory
 * (with warning-text filtering so error messages never leak into subtitles).
 */
export async function translateTextFree(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  if (!text.trim()) return text;

  // 1. Primary: Google Translate free gtx (much better Hindi/Gujarati/English accuracy)
  try {
    return await translateWithGoogleFree(text, sourceLang, targetLang);
  } catch {
    // 2. Fallback: MyMemory public API
    const src = sourceLang === 'auto' ? 'autodetect' : sourceLang;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(`${src}|${targetLang}`)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Translation failed (${res.status})`);
    const data = await res.json();
    const translated = data?.responseData?.translatedText;
    if (
      !translated ||
      typeof translated !== 'string' ||
      /MYMEMORY WARNING|QUERY LENGTH LIMIT|PLEASE SELECT TWO DISTINCT/i.test(translated)
    ) {
      throw new Error('Translation service unavailable or quota warning');
    }
    return translated;
  }
}

/**
 * Translates subtitle cues cleanly with sentence context using Google Translate gtx
 * (free, zero API key) with automatic MyMemory fallback.
 */
export async function translateCues(
  cues: SubtitleCue[],
  sourceLang: string,
  targetLang: string,
  onProgress?: (done: number, total: number) => void
): Promise<SubtitleCue[]> {
  if (cues.length === 0) return [];

  // Batch up to 8 cues together using a unique line delimiter so the translator keeps natural context
  const SEP = '\n[[[FM_LINE]]]\n';
  const BATCH_SIZE = 8;
  const out: SubtitleCue[] = [];
  let done = 0;

  for (let i = 0; i < cues.length; i += BATCH_SIZE) {
    const batch = cues.slice(i, i + BATCH_SIZE);
    const combined = batch.map((c) => c.text.trim()).join(SEP);

    try {
      const translatedBlock = await translateWithGoogleFree(combined, sourceLang, targetLang);
      const parts = translatedBlock.split(/\s*\[\[\[FM_LINE\]\]\]\s*/i);

      if (parts.length === batch.length) {
        batch.forEach((cue, idx) => {
          out.push({ ...cue, translatedText: (parts[idx] || cue.text).trim() });
          done++;
          onProgress?.(done, cues.length);
        });
        continue;
      }
    } catch {
      // Fallback to individual cue translation below
    }

    const fallbackResults = await Promise.all(
      batch.map(async (cue) => {
        try {
          const translated = await translateTextFree(cue.text, sourceLang, targetLang);
          return { ...cue, translatedText: translated };
        } catch {
          return { ...cue, translatedText: cue.translatedText || cue.text };
        } finally {
          done++;
          onProgress?.(done, cues.length);
        }
      })
    );
    out.push(...fallbackResults);
  }

  return out;
}

export const DEMO_SAMPLE_CUES: SubtitleCue[] = [
  { id: 'demo-1', start: 0.0, end: 2.2, text: 'Welcome to FontMotions auto subtitles.' },
  { id: 'demo-2', start: 2.2, end: 4.8, text: 'Translate any language into any language easily.' },
  { id: 'demo-3', start: 4.8, end: 7.4, text: 'Switch between word by word or sentence mode.' },
  { id: 'demo-4', start: 7.4, end: 10.2, text: 'Export clean SRT, VTT, or After Effects scripts!' },
];
