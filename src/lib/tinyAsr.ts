/**
 * On-device speech-to-text powered by Telegram's open-source TinyASR
 * (Apache 2.0) running completely inside a Web Worker via WebAssembly.
 *
 * - Zero audio leaves the user's phone or browser.
 * - Zero EC2 CPU/RAM and zero Gemini/Groq transcription API quota.
 * - `tinyasr.wasm` (~885 KB) is self-hosted in `/tinyasr/` so the WASM ABI
 *   never drifts; quantized INT4 language models (~31-38 MB) download lazily
 *   on first use from HuggingFace (with GitHub Pages fallback) and stay
 *   permanently cached in the browser's Cache Storage.
 */
import { voiceLanguageOption } from './voicePrefs';

const CACHE_NAME = 'mesarva-tinyasr-v1';
const VAD_FILE = 'silero_vad.onnx';
const VAD_MB = 1.9;

const MODEL_MIRRORS = [
  'https://huggingface.co/TelegramMessenger/TinyASR/resolve/main/models/',
  'https://dkaraush.github.io/tinyasr/models/'
];

export interface TinyAsrWord {
  text: string;
  join?: boolean;
  start?: number;
  end?: number;
}

export interface TinyAsrDownloadProgress {
  label: string;
  loadedMb: number;
  totalMb: number;
  percent: number;
}

export interface TinyAsrSessionHandle {
  stop: () => Promise<string>;
  abort: () => void;
}

export interface CachedModelInfo {
  file: string;
  sizeMb: number;
}

type WorkerEvent =
  | { type: 'commit'; words: TinyAsrWord[] }
  | { type: 'replace'; words: TinyAsrWord[] }
  | { type: 'partial'; open: TinyAsrWord[]; tail: TinyAsrWord[] };

/** Joins TinyASR word tokens while honouring `join` (no leading space) and line breaks. */
export function formatTinyAsrWords(words: readonly TinyAsrWord[]): string {
  let out = '';
  for (const w of words) {
    if (!w?.text) continue;
    if (w.text === '\n' || w.text === '\n\n') {
      out += w.text;
      continue;
    }
    const needsSpace = out.length > 0 && !out.endsWith('\n') && !w.join;
    out += (needsSpace ? ' ' : '') + w.text;
  }
  return out.replace(/\s+/g, ' ').trim();
}

export function isTinyAsrSupported(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  return Boolean(
    typeof WebAssembly === 'object' &&
      typeof Worker === 'function' &&
      typeof DecompressionStream === 'function' &&
      AudioCtx &&
      navigator.mediaDevices?.getUserMedia
  );
}

/** Single-threaded Web Worker script speaking tinyasr.wasm's exact C ABI. */
const WORKER_SCRIPT = `
let x = null;
let MEM = null;
let vad = null;
const models = {};
const BEAM = 1;
let S = 0;
let M = 0;

const mem = () => new Uint8Array(MEM.buffer);
function str(p) {
  if (!p) return null;
  const m = mem();
  let e = p;
  while (m[e]) e++;
  return new TextDecoder().decode(m.slice(p, e));
}
function put(b) {
  const p = x.tinyasr_alloc(b.length);
  mem().set(b, p);
  return [p, b.length];
}
function cstr(s) {
  return put(new TextEncoder().encode(s + '\\0'));
}
function free(pair) {
  x.tinyasr_dealloc(pair[0], pair[1]);
}
function withPcm(a, f) {
  const p = x.tinyasr_alloc(a.length * 4);
  new Float32Array(MEM.buffer, p, a.length).set(a);
  try { return f(p); } finally { x.tinyasr_dealloc(p, a.length * 4); }
}
function loadModel(file, buf) {
  if (models[file]) return;
  const a = put(new Uint8Array(buf));
  const v = put(vad);
  const err = x.tinyasr_alloc(256);
  mem()[err] = 0;
  const m = x.tinyasr_load(a[0], a[1], v[0], v[1], err, 256);
  free(a);
  free(v);
  const e = str(err);
  x.tinyasr_dealloc(err, 256);
  if (!m) throw new Error(e || ('Could not load voice model ' + file));
  models[file] = m;
}
function newSession(lang) {
  const l = cstr(lang || '');
  const err = x.tinyasr_alloc(512);
  mem()[err] = 0;
  const p = x.tinyasr_session_new(M, l[0], x.tinyasr_clock(), BEAM, 0, err, 512);
  const e = str(err);
  free(l);
  x.tinyasr_dealloc(err, 512);
  if (!p) throw new Error(e || 'Could not start speech recognition');
  return p;
}
function finishSession() {
  if (!S) return;
  const raw = str(x.tinyasr_session_finish(S));
  x.tinyasr_session_free(S);
  S = 0;
  if (raw) postMessage({ type: 'events', ev: JSON.parse(raw) });
}

onmessage = (ev) => {
  const m = ev.data;
  try {
    if (m.type === 'init') {
      vad = new Uint8Array(m.vad);
      const ex = new WebAssembly.Instance(new WebAssembly.Module(m.wasm), {
        env: { now: () => performance.now() / 1000 }
      }).exports;
      x = ex;
      MEM = ex.memory;
      postMessage({ type: 'ready' });
    } else if (m.type === 'model') {
      loadModel(m.file, m.buf);
      postMessage({ type: 'loaded', file: m.file });
    } else if (m.type === 'start') {
      if (S) { x.tinyasr_session_free(S); S = 0; }
      M = models[m.file];
      if (!M) throw new Error('Voice model is not loaded yet.');
      S = newSession(m.lang);
      postMessage({ type: 'started' });
    } else if (m.type === 'audio') {
      if (S) {
        const raw = str(withPcm(m.x, (p) => x.tinyasr_session_push(S, p, m.x.length)));
        if (raw) postMessage({ type: 'events', ev: JSON.parse(raw) });
      }
    } else if (m.type === 'stop') {
      finishSession();
      postMessage({ type: 'stopped' });
    } else if (m.type === 'abort') {
      if (S) { x.tinyasr_session_free(S); S = 0; }
    }
  } catch (err) {
    postMessage({ type: 'error', text: String((err && err.message) || err) });
  }
};
`;

const WORKLET_PROCESSOR = `
class TinyAsrResampler extends AudioWorkletProcessor {
  constructor() {
    super();
    this.r = sampleRate / 16000;
    this.t = 0;
    this.p = 0;
    this.q = 0;
    this.o = [];
  }
  process(inputs) {
    const c = inputs[0] && inputs[0][0];
    if (!c) return true;
    const r = this.r;
    const n = c.length;
    const x = new Float32Array(n);
    for (let j = 0; j < n; j++) {
      const a = j > 0 ? c[j - 1] : this.p;
      const b = c[j];
      const d = j + 1 < n ? c[j + 1] : c[j];
      x[j] = r >= 2 ? (a + b + d) / 3 : b;
    }
    let t = this.t;
    while (t < n - 1) {
      const k = Math.floor(t);
      const f = t - k;
      const a = k < 0 ? this.q : x[k];
      this.o.push(a + (x[k + 1] - a) * f);
      t += r;
    }
    this.t = t - n;
    this.p = c[n - 1];
    this.q = x[n - 1];
    if (this.o.length >= 640) {
      const out = Float32Array.from(this.o);
      this.o = [];
      this.port.postMessage(out, [out.buffer]);
    }
    return true;
  }
}
registerProcessor('tinyasr-resampler', TinyAsrResampler);
`;

async function gunzip(buf: ArrayBuffer): Promise<ArrayBuffer> {
  const head = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
  if (head[0] !== 0x1f || head[1] !== 0x8b) return buf;
  return new Response(
    new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))
  ).arrayBuffer();
}

function cacheKeyFor(file: string): string {
  return `https://mesarva.local/tinyasr-models/${file}.gz`;
}

async function openModelCache(): Promise<Cache | null> {
  if (typeof caches === 'undefined') return null;
  try {
    return await caches.open(CACHE_NAME);
  } catch {
    return null;
  }
}

/** Downloads a `.gz` weight file with streaming progress and caches it permanently. */
async function fetchCachedAsset(
  file: string,
  expectedMb: number,
  label: string,
  onProgress?: (progress: TinyAsrDownloadProgress) => void
): Promise<ArrayBuffer> {
  const cache = await openModelCache();
  const key = cacheKeyFor(file);
  const cached = cache ? await cache.match(key) : null;
  if (cached) {
    return gunzip(await cached.arrayBuffer());
  }

  let response: Response | null = null;
  let lastError: Error | null = null;

  for (const base of MODEL_MIRRORS) {
    try {
      const res = await fetch(`${base}${file}.gz`);
      if (res.ok) {
        response = res;
        break;
      }
      lastError = new Error(`Download failed (${res.status})`);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error('Could not download voice model.');
    }
  }

  if (!response) {
    throw lastError ?? new Error('Could not download the on-device voice model.');
  }

  const totalBytes = Number(response.headers.get('content-length')) || Math.round(expectedMb * 1e6);
  const reader = response.body?.getReader();
  const chunks: Uint8Array[] = [];
  let gotBytes = 0;

  const emit = () => {
    if (!onProgress) return;
    const totalMb = Math.max(0.1, Math.round((totalBytes / 1e6) * 10) / 10);
    const loadedMb = Math.round((gotBytes / 1e6) * 10) / 10;
    onProgress({
      label,
      loadedMb,
      totalMb,
      percent: Math.min(99, Math.round((gotBytes / totalBytes) * 100))
    });
  };

  emit();
  if (reader) {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        gotBytes += value.byteLength;
        emit();
      }
    }
  } else {
    const raw = new Uint8Array(await response.arrayBuffer());
    chunks.push(raw);
    gotBytes = raw.byteLength;
  }

  const gzippedBlob = new Blob(chunks as BlobPart[], { type: 'application/gzip' });
  if (cache) {
    await cache
      .put(
        key,
        new Response(gzippedBlob, {
          headers: {
            'Content-Type': 'application/gzip',
            'Content-Length': String(gzippedBlob.size)
          }
        })
      )
      .catch(() => {});
  }

  onProgress?.({
    label,
    loadedMb: Math.round((gzippedBlob.size / 1e6) * 10) / 10,
    totalMb: Math.round((gzippedBlob.size / 1e6) * 10) / 10,
    percent: 100
  });

  return gunzip(await gzippedBlob.arrayBuffer());
}

async function fetchWasmBinary(): Promise<ArrayBuffer> {
  // Prefer the Relaxed SIMD build when supported by this browser/WebView.
  for (const url of ['/tinyasr/tinyasr-relaxed.wasm', '/tinyasr/tinyasr.wasm']) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const buf = await res.arrayBuffer();
      if (WebAssembly.validate(buf)) return buf;
    } catch {
      // Try standard SIMD128 build next.
    }
  }
  throw new Error('Could not load the on-device voice engine.');
}

// Shared warm worker state so recording #2 starts in milliseconds.
let worker: Worker | null = null;
let workerInitPromise: Promise<void> | null = null;
const loadedModels = new Set<string>();
const modelLoadPromises = new Map<string, Promise<void>>();

let activeCallbacks: {
  onEvents?: (events: WorkerEvent[]) => void;
  onStopped?: () => void;
  onError?: (message: string) => void;
  onStarted?: () => void;
} = {};

let pendingInitResolve: (() => void) | null = null;
let pendingInitReject: ((err: Error) => void) | null = null;
const pendingModelResolvers = new Map<string, { resolve: () => void; reject: (err: Error) => void }>();

function resetWorker(): void {
  if (worker) {
    worker.terminate();
    worker = null;
  }
  workerInitPromise = null;
  loadedModels.clear();
  modelLoadPromises.clear();
  pendingInitResolve = null;
  pendingInitReject = null;
  pendingModelResolvers.clear();
  activeCallbacks = {};
}

async function ensureWorker(onProgress?: (progress: TinyAsrDownloadProgress) => void): Promise<Worker> {
  if (worker && workerInitPromise) {
    await workerInitPromise;
    return worker;
  }

  workerInitPromise = (async () => {
    const [wasm, vad] = await Promise.all([
      fetchWasmBinary(),
      fetchCachedAsset(VAD_FILE, VAD_MB, 'Voice detector', onProgress)
    ]);

    const blobUrl = URL.createObjectURL(new Blob([WORKER_SCRIPT], { type: 'text/javascript' }));
    const w = new Worker(blobUrl);
    const release = () => URL.revokeObjectURL(blobUrl);
    w.addEventListener('message', release, { once: true });
    w.addEventListener('error', release, { once: true });

    w.onmessage = (ev: MessageEvent) => {
      const m = ev.data;
      if (m.type === 'ready') {
        pendingInitResolve?.();
        pendingInitResolve = null;
        pendingInitReject = null;
      } else if (m.type === 'loaded') {
        loadedModels.add(m.file);
        pendingModelResolvers.get(m.file)?.resolve();
        pendingModelResolvers.delete(m.file);
      } else if (m.type === 'started') {
        activeCallbacks.onStarted?.();
      } else if (m.type === 'events') {
        activeCallbacks.onEvents?.(m.ev ?? []);
      } else if (m.type === 'stopped') {
        activeCallbacks.onStopped?.();
      } else if (m.type === 'error') {
        const err = new Error(m.text || 'On-device speech engine error.');
        if (pendingInitReject) {
          pendingInitReject(err);
          pendingInitResolve = null;
          pendingInitReject = null;
        }
        for (const [, waiter] of pendingModelResolvers) waiter.reject(err);
        pendingModelResolvers.clear();
        activeCallbacks.onError?.(err.message);
      }
    };

    w.onerror = () => {
      const err = new Error('On-device speech worker failed to start.');
      pendingInitReject?.(err);
      activeCallbacks.onError?.(err.message);
      resetWorker();
    };

    worker = w;
    await new Promise<void>((resolve, reject) => {
      pendingInitResolve = resolve;
      pendingInitReject = reject;
      w.postMessage({ type: 'init', wasm, vad }, [wasm, vad]);
    });
  })().catch((err) => {
    resetWorker();
    throw err;
  });

  await workerInitPromise;
  return worker!;
}

/** Ensures both the WASM runtime and the chosen language model are downloaded & loaded. */
export async function prepareTinyAsrModel(
  langCode: string,
  onProgress?: (progress: TinyAsrDownloadProgress) => void
): Promise<void> {
  const option = voiceLanguageOption(langCode);
  const w = await ensureWorker(onProgress);
  if (loadedModels.has(option.file)) return;

  const existing = modelLoadPromises.get(option.file);
  if (existing) return existing;

  const task = (async () => {
    const buf = await fetchCachedAsset(option.file, option.mb, option.label, onProgress);
    await new Promise<void>((resolve, reject) => {
      pendingModelResolvers.set(option.file, { resolve, reject });
      w.postMessage({ type: 'model', file: option.file, buf }, [buf]);
    });
  })().finally(() => {
    modelLoadPromises.delete(option.file);
  });

  modelLoadPromises.set(option.file, task);
  return task;
}

interface MicPipeline {
  stream: MediaStream;
  ctx: AudioContext;
  close: () => void;
}

async function openPcmMic(raw: boolean, onChunk: (pcm16k: Float32Array) => void): Promise<MicPipeline> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: raw
      ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      : { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
  });

  const AudioCtx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  const source = ctx.createMediaStreamSource(stream);

  let cleanupNode: () => void = () => {};

  if (ctx.audioWorklet) {
    const url = URL.createObjectURL(new Blob([WORKLET_PROCESSOR], { type: 'text/javascript' }));
    try {
      await ctx.audioWorklet.addModule(url);
    } finally {
      URL.revokeObjectURL(url);
    }
    const node = new AudioWorkletNode(ctx, 'tinyasr-resampler');
    node.port.onmessage = (ev: MessageEvent<Float32Array>) => onChunk(ev.data);
    source.connect(node);
    cleanupNode = () => {
      node.port.onmessage = null;
      node.disconnect();
    };
  } else {
    // Fallback for older WebViews without AudioWorklet: downsample inside ScriptProcessor.
    const ratio = ctx.sampleRate / 16000;
    const node = ctx.createScriptProcessor(4096, 1, 1);
    node.onaudioprocess = (ev) => {
      const input = ev.inputBuffer.getChannelData(0);
      const outLen = Math.floor(input.length / ratio);
      const out = new Float32Array(outLen);
      for (let i = 0; i < outLen; i++) {
        out[i] = input[Math.min(input.length - 1, Math.floor(i * ratio))];
      }
      if (out.length) onChunk(out);
    };
    source.connect(node);
    node.connect(ctx.destination);
    cleanupNode = () => {
      node.onaudioprocess = null;
      node.disconnect();
    };
  }

  if (ctx.state === 'suspended') await ctx.resume();

  return {
    stream,
    ctx,
    close: () => {
      cleanupNode();
      source.disconnect();
      stream.getTracks().forEach((track) => track.stop());
      void ctx.close().catch(() => {});
    }
  };
}

/**
 * Starts a live on-device TinyASR recording session.
 * Streams real-time words to `onPartial` and returns the finalized punctuated
 * transcript when `stop()` is called.
 */
export async function startTinyAsrSession({
  lang,
  onProgress,
  onPartial,
  onError
}: {
  lang: string;
  onProgress?: (progress: TinyAsrDownloadProgress) => void;
  onPartial: (text: string) => void;
  onError?: (message: string) => void;
}): Promise<TinyAsrSessionHandle> {
  const option = voiceLanguageOption(lang);
  await prepareTinyAsrModel(option.code, onProgress);
  const w = worker!;

  let committed: TinyAsrWord[] = [];
  let openWords: TinyAsrWord[] = [];
  let tailWords: TinyAsrWord[] = [];
  let stopped = false;

  const currentTranscript = () => formatTinyAsrWords([...committed, ...openWords, ...tailWords]);

  let resolveStop: ((text: string) => void) | null = null;

  activeCallbacks = {
    onEvents: (events) => {
      for (const e of events) {
        if (e.type === 'commit') {
          committed.push(...e.words);
          openWords = [];
          tailWords = [];
        } else if (e.type === 'replace') {
          committed = [...e.words];
          openWords = [];
          tailWords = [];
        } else if (e.type === 'partial') {
          openWords = e.open ?? [];
          tailWords = e.tail ?? [];
        }
      }
      onPartial(currentTranscript());
    },
    onStopped: () => {
      const finalText = currentTranscript();
      resolveStop?.(finalText);
      resolveStop = null;
    },
    onError: (msg) => {
      onError?.(msg);
      resolveStop?.(currentTranscript());
      resolveStop = null;
    }
  };

  let peak = 0;
  let heardSamples = 0;
  let rawMode = true;
  let mic: MicPipeline | null = null;

  const onChunk = (chunk: Float32Array) => {
    if (stopped) return;
    for (let i = 0; i < chunk.length; i++) {
      const v = Math.abs(chunk[i]);
      if (v > peak) peak = v;
    }
    heardSamples += chunk.length;

    // Some microphones return zeros without browser AGC/processing; reopen automatically.
    if (heardSamples >= 2 * 16000 && peak < 0.001 && rawMode && mic) {
      rawMode = false;
      heardSamples = 0;
      const oldMic = mic;
      oldMic.close();
      void openPcmMic(false, onChunk)
        .then((nextMic) => {
          if (stopped) nextMic.close();
          else mic = nextMic;
        })
        .catch(() => {});
    }

    w.postMessage({ type: 'audio', x: chunk }, [chunk.buffer]);
  };

  mic = await openPcmMic(true, onChunk);

  await new Promise<void>((resolve, reject) => {
    const prevError = activeCallbacks.onError;
    activeCallbacks.onStarted = () => {
      activeCallbacks.onStarted = undefined;
      activeCallbacks.onError = prevError;
      resolve();
    };
    activeCallbacks.onError = (msg) => {
      activeCallbacks.onStarted = undefined;
      activeCallbacks.onError = prevError;
      mic?.close();
      reject(new Error(msg));
    };
    w.postMessage({ type: 'start', file: option.file, lang: option.code });
  });

  return {
    stop: () => {
      if (stopped) return Promise.resolve(currentTranscript());
      stopped = true;
      mic?.close();
      mic = null;
      return new Promise<string>((resolve) => {
        const timer = window.setTimeout(() => {
          if (!resolveStop) return;
          const fallback = currentTranscript();
          resolveStop = null;
          resolve(fallback);
        }, 6000);
        resolveStop = (text) => {
          window.clearTimeout(timer);
          resolve(text);
        };
        w.postMessage({ type: 'stop' });
      });
    },
    abort: () => {
      stopped = true;
      mic?.close();
      mic = null;
      resolveStop = null;
      activeCallbacks = {};
      w.postMessage({ type: 'abort' });
    }
  };
}

export async function listCachedTinyAsrModels(): Promise<CachedModelInfo[]> {
  const cache = await openModelCache();
  if (!cache) return [];
  const keys = await cache.keys();
  const list: CachedModelInfo[] = [];
  for (const req of keys) {
    const res = await cache.match(req);
    if (!res) continue;
    const len = Number(res.headers.get('content-length')) || (await res.clone().arrayBuffer()).byteLength;
    const file = req.url.split('/').pop()?.replace(/\.gz$/, '') ?? req.url;
    list.push({ file, sizeMb: Math.round((len / 1e6) * 10) / 10 });
  }
  return list;
}

export async function clearTinyAsrCache(): Promise<void> {
  resetWorker();
  if (typeof caches !== 'undefined') {
    await caches.delete(CACHE_NAME).catch(() => {});
  }
}
