import { pipeline, env } from '@huggingface/transformers';

// Run purely from browser cache + HuggingFace CDN (no local model files needed)
env.allowLocalModels = false;
env.useBrowserCache = true;

let currentModelId: string | null = null;
let currentDevice: 'webgpu' | 'wasm' = 'wasm';
let transcriber: any = null;

// Map UI language codes to Whisper language names
const WHISPER_LANG_MAP: Record<string, string> = {
  en: 'english',
  hi: 'hindi',
  gu: 'gujarati',
  mr: 'marathi',
  ta: 'tamil',
  te: 'telugu',
  bn: 'bengali',
  pa: 'punjabi',
  kn: 'kannada',
  ml: 'malayalam',
  ur: 'urdu',
  es: 'spanish',
  fr: 'french',
  de: 'german',
  it: 'italian',
  pt: 'portuguese',
  ru: 'russian',
  ja: 'japanese',
  ko: 'korean',
  'zh-CN': 'chinese',
  'zh-TW': 'chinese',
  ar: 'arabic',
  tr: 'turkish',
  id: 'indonesian',
  vi: 'vietnamese',
  th: 'thai',
  nl: 'dutch',
  pl: 'polish',
  uk: 'ukrainian',
  fa: 'persian',
};

async function detectPreferredDevice(): Promise<'webgpu' | 'wasm'> {
  try {
    const nav = self.navigator as any;
    if (nav?.gpu) {
      const adapter = await nav.gpu.requestAdapter();
      if (adapter) return 'webgpu';
    }
  } catch {
    // Fallback silently to WASM
  }
  return 'wasm';
}

function getFriendlyModelLabel(modelId: string): string {
  if (modelId.includes('small')) return 'FontMotions Small';
  if (modelId.includes('base')) return 'FontMotions Base';
  return 'FontMotions Tiny';
}

async function ensureModelLoaded(modelId: string) {
  const preferredDevice = await detectPreferredDevice();
  if (transcriber && currentModelId === modelId) return;

  const modelLabel = getFriendlyModelLabel(modelId);

  const tryLoad = async (device: 'webgpu' | 'wasm') => {
    const fileProgress = new Map<string, { loaded: number; total: number }>();

    self.postMessage({
      type: 'status',
      status: 'loading',
      message: `Loading ${modelLabel}...`,
      progress: 0,
    });

    // Better precision on decoder cuts Indic (Hindi/Gujarati) garbage & repetition drastically
    const dtypeConfig =
      device === 'webgpu'
        ? { encoder_model: 'fp32', decoder_model_merged: 'q4' }
        : { encoder_model: 'q8', decoder_model_merged: 'q8' };

    return await pipeline('automatic-speech-recognition', modelId, {
      device,
      dtype: dtypeConfig as any,
      progress_callback: (info: any) => {
        if (info?.status === 'progress' && info?.file) {
          fileProgress.set(info.file, {
            loaded: Number(info.loaded) || 0,
            total: Number(info.total) || 1,
          });
          let loadedSum = 0;
          let totalSum = 0;
          fileProgress.forEach((v) => {
            loadedSum += v.loaded;
            totalSum += v.total;
          });
          const pct = totalSum > 0 ? Math.min(99, Math.round((loadedSum / totalSum) * 100)) : 0;
          self.postMessage({
            type: 'progress',
            progress: pct,
            file: info.file,
          });
        } else if (info?.status === 'ready') {
          self.postMessage({
            type: 'progress',
            progress: 100,
            message: `${modelLabel} ready! Processing audio...`,
          });
        }
      },
    });
  };

  try {
    transcriber = await tryLoad(preferredDevice);
    currentDevice = preferredDevice;
  } catch {
    // WebGPU driver issues fallback seamlessly to WASM
    if (preferredDevice === 'webgpu') {
      transcriber = await tryLoad('wasm');
      currentDevice = 'wasm';
    } else {
      throw new Error('Failed to load FontMotions engine. Try FontMotions Base or Tiny.');
    }
  }

  currentModelId = modelId;
}

self.onmessage = async (event: MessageEvent) => {
  const { type, segments, audio, modelId, language, task } = event.data || {};
  if (type !== 'transcribe') return;

  try {
    await ensureModelLoaded(modelId);

    const whisperLang = language && language !== 'auto' ? WHISPER_LANG_MAP[language] : undefined;
    const whisperTask = task === 'translate' ? 'translate' : 'transcribe';

    // Anti-hallucination & anti-repetition decoding configuration
    const baseOptions: Record<string, any> = {
      chunk_length_s: 20,
      stride_length_s: 3,
      return_timestamps: true,
      task: whisperTask,
      temperature: 0,
      no_repeat_ngram_size: 3,
      repetition_penalty: 1.2,
      condition_on_previous_text: false,
      ...(whisperLang ? { language: whisperLang } : {}),
    };

    // Preferred path: VAD-trimmed speech segments (eliminates silence/music hallucination loops!)
    if (Array.isArray(segments) && segments.length > 0) {
      const allChunks: { timestamp: [number, number]; text: string }[] = [];

      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i] as { audio: Float32Array; startOffset: number; endOffset: number };
        const pct = Math.round(((i) / segments.length) * 100);
        self.postMessage({
          type: 'status',
          status: 'transcribing',
          message: `Transcribing part ${i + 1}/${segments.length}...`,
          progress: Math.max(5, pct),
        });

        // Skip ultra-tiny noise blips (< 0.25s)
        if (!seg.audio || seg.audio.length < 4000) continue;

        const out = await transcriber(seg.audio, baseOptions);
        const segDuration = Math.max(0.3, seg.endOffset - seg.startOffset);

        if (Array.isArray(out?.chunks) && out.chunks.length > 0) {
          for (const ch of out.chunks) {
            const text = (ch?.text || '').trim();
            if (!text) continue;
            const localStart = Array.isArray(ch.timestamp) && typeof ch.timestamp[0] === 'number' ? ch.timestamp[0] : 0;
            const localEnd = Array.isArray(ch.timestamp) && typeof ch.timestamp[1] === 'number' ? ch.timestamp[1] : segDuration;
            allChunks.push({
              timestamp: [
                Number((seg.startOffset + Math.max(0, localStart)).toFixed(2)),
                Number((seg.startOffset + Math.min(segDuration + 0.2, Math.max(localStart + 0.25, localEnd))).toFixed(2)),
              ],
              text,
            });
          }
        } else if (typeof out?.text === 'string' && out.text.trim()) {
          allChunks.push({
            timestamp: [
              Number(seg.startOffset.toFixed(2)),
              Number(seg.endOffset.toFixed(2)),
            ],
            text: out.text.trim(),
          });
        }
      }

      self.postMessage({
        type: 'complete',
        output: {
          chunks: allChunks,
          text: allChunks.map((c) => c.text).join(' '),
          device: currentDevice,
        },
      });
      return;
    }

    // Fallback path: full audio buffer
    self.postMessage({
      type: 'status',
      status: 'transcribing',
      message: 'Transcribing audio...',
      progress: 50,
    });

    const output = await transcriber(audio, baseOptions);
    self.postMessage({
      type: 'complete',
      output: { ...output, device: currentDevice },
    });
  } catch (err: any) {
    self.postMessage({
      type: 'error',
      error: err?.message || 'Transcription failed. Try FontMotions Base/Tiny or select the spoken language.',
    });
  }
};
