/**
 * Speaking instead of typing.
 *
 * Supports two engines:
 * - **On-device private voice (TinyASR WebAssembly, default):** runs 100%
 *   locally inside a Web Worker on the user's phone or browser. Streams live
 *   words while speaking, runs a punctuated second pass on Stop, spends zero
 *   EC2/API quota, and never uploads raw audio.
 * - **Cloud AI voice (fallback / optional):** records audio and transcribes via
 *   the server's configured AI provider (Gemini / Groq / OpenAI Whisper), with
 *   browser `SpeechRecognition` as live preview and offline fallback.
 *
 * Nothing is ever sent on its own; the text lands in the message box to be read.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { chatApi } from '@/api';
import { errorMessage } from '@/api/http';
import { isNativeApp } from '@/lib/native';
import {
  isTinyAsrSupported,
  startTinyAsrSession,
  type TinyAsrDownloadProgress,
  type TinyAsrSessionHandle
} from '@/lib/tinyAsr';
import {
  getVoiceLanguage,
  getVoiceMode,
  setVoiceLanguage,
  setVoiceMode,
  subscribeVoicePrefs,
  type VoiceMode
} from '@/lib/voicePrefs';

export type VoiceState = 'idle' | 'downloading' | 'listening' | 'transcribing';

/** Closest preset for Hinglish in browser SpeechRecognition preview. */
const LANG = 'en-IN';

/** Below this there is no speech in the clip, only the click of the button. */
const MIN_CLIP_BYTES = 1200;

type Recogniser = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
};

const SpeechRecognitionCtor = (): (new () => Recogniser) | null => {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/** getUserMedia is absent on http:// origins, which is worth saying out loud. */
const canRecord = () =>
  typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);

const MIME_CANDIDATES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];

const pickMimeType = () =>
  MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported?.(type)) ?? '';

export function useVoiceInput({ onText }: { onText: (text: string) => void }) {
  const [state, setState] = useState<VoiceState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState('');
  const [downloadProgress, setDownloadProgress] = useState<TinyAsrDownloadProgress | null>(null);
  const [mode, setModeState] = useState<VoiceMode>(() => getVoiceMode());
  const [lang, setLangState] = useState<string>(() => getVoiceLanguage());

  const localSupported = isTinyAsrSupported();
  const effectiveMode: VoiceMode = mode === 'local' && localSupported ? 'local' : 'cloud';

  const recogniser = useRef<Recogniser | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const localSession = useRef<TinyAsrSessionHandle | null>(null);
  const cancelled = useRef(false);
  const chunks = useRef<Blob[]>([]);
  /** What the browser heard, kept only in case the server cannot answer. */
  const heard = useRef('');
  /** Distinguishes "the user pressed stop" from "the engine gave up". */
  const wanted = useRef(false);

  const supported = localSupported || canRecord() || Boolean(SpeechRecognitionCtor());

  useEffect(
    () =>
      subscribeVoicePrefs(() => {
        setModeState(getVoiceMode());
        setLangState(getVoiceLanguage());
      }),
    []
  );

  const setMode = useCallback((next: VoiceMode) => {
    setVoiceMode(next);
    setModeState(next);
    setError(null);
  }, []);

  const setLang = useCallback((next: string) => {
    setVoiceLanguage(next);
    setLangState(next);
    setError(null);
  }, []);

  const reset = useCallback(() => {
    wanted.current = false;
    heard.current = '';
    setPreview('');
    setDownloadProgress(null);
    setState('idle');
  }, []);

  const releaseMic = useCallback(() => {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
  }, []);

  /** The preview engine for cloud mode. Its transcript is a fallback, never the answer. */
  const startPreview = useCallback(() => {
    const Ctor = SpeechRecognitionCtor();
    if (!Ctor) return;

    try {
      const engine = new Ctor();
      engine.lang = LANG;
      engine.interimResults = true;
      engine.maxAlternatives = 1;
      // Ignored on Android Chrome, which stops at every pause - the restart in
      // `onend` is what actually keeps it running there.
      engine.continuous = true;

      engine.onresult = (event: any) => {
        let settled = '';
        let pending = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          if (result.isFinal) settled += result[0].transcript;
          else pending += result[0].transcript;
        }
        if (settled) heard.current = `${heard.current} ${settled}`.trim();
        setPreview(`${heard.current} ${pending}`.trim());
      };

      engine.onerror = () => {};

      engine.onend = () => {
        if (!wanted.current) return;
        try {
          engine.start();
        } catch {
          // Already restarting.
        }
      };

      recogniser.current = engine;
      engine.start();
    } catch {
      recogniser.current = null;
    }
  }, []);

  const startCloud = useCallback(async () => {
    if (!canRecord()) {
      if (!SpeechRecognitionCtor()) {
        setError('This browser cannot record audio. Type your message instead.');
        return;
      }
      wanted.current = true;
      setState('listening');
      startPreview();
      return;
    }

    try {
      stream.current = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
    } catch (err) {
      setError(
        (err as Error)?.name === 'NotAllowedError'
          ? isNativeApp()
            ? 'Microphone access was blocked. Allow it for MeSarva in your phone settings.'
            : 'Microphone access was blocked. Allow it in your browser settings.'
          : 'Could not start the microphone.'
      );
      return;
    }

    const mimeType = pickMimeType();
    const engine = new MediaRecorder(
      stream.current,
      mimeType ? { mimeType, audioBitsPerSecond: 32_000 } : undefined
    );
    chunks.current = [];

    engine.ondataavailable = (event) => {
      if (event.data.size) chunks.current.push(event.data);
    };

    engine.onstop = async () => {
      releaseMic();
      const clip = new Blob(chunks.current, { type: engine.mimeType || 'audio/webm' });
      chunks.current = [];
      const fallback = heard.current.trim();

      if (clip.size < MIN_CLIP_BYTES) {
        if (fallback) onText(fallback);
        reset();
        return;
      }

      setState('transcribing');
      try {
        const text = await chatApi.transcribe(clip, `voice-note.${extensionFor(engine.mimeType)}`);
        if (text.trim()) onText(text.trim());
        else if (fallback) onText(fallback);
        else setError('That came through silent. Try again.');
      } catch (err) {
        if (fallback) onText(fallback);
        else setError(errorMessage(err, 'Could not transcribe that. Try typing instead.'));
      } finally {
        reset();
      }
    };

    recorder.current = engine;
    wanted.current = true;
    setState('listening');
    engine.start();
    startPreview();
  }, [onText, releaseMic, reset, startPreview]);

  const startLocal = useCallback(async () => {
    cancelled.current = false;
    setState('downloading');
    setDownloadProgress(null);

    try {
      const handle = await startTinyAsrSession({
        lang,
        onProgress: (progress) => {
          if (!cancelled.current) setDownloadProgress(progress);
        },
        onPartial: (text) => {
          if (!cancelled.current) setPreview(text);
        },
        onError: (msg) => {
          if (!cancelled.current) setError(msg);
        }
      });

      if (cancelled.current) {
        handle.abort();
        reset();
        return;
      }

      localSession.current = handle;
      setDownloadProgress(null);
      setState('listening');
    } catch (err) {
      if (cancelled.current) {
        reset();
        return;
      }
      const errName = (err as Error)?.name;
      if (errName === 'NotAllowedError') {
        reset();
        setError(
          isNativeApp()
            ? 'Microphone access was blocked. Allow it for MeSarva in your phone settings.'
            : 'Microphone access was blocked. Allow it in your browser settings.'
        );
        return;
      }
      // If on-device WASM or CDN download fails, fall back smoothly to cloud voice.
      reset();
      setError('On-device voice could not start, switching to cloud voice.');
      await startCloud();
    }
  }, [lang, reset, startCloud]);

  const start = useCallback(async () => {
    if (state !== 'idle') return;
    setError(null);
    heard.current = '';
    setPreview('');
    if (effectiveMode === 'local') {
      await startLocal();
    } else {
      await startCloud();
    }
  }, [effectiveMode, startCloud, startLocal, state]);

  const stop = useCallback(() => {
    if (state === 'downloading') {
      cancelled.current = true;
      reset();
      return;
    }

    if (localSession.current) {
      const handle = localSession.current;
      localSession.current = null;
      setState('transcribing');
      void handle
        .stop()
        .then((finalText) => {
          const clean = finalText.trim();
          if (clean) onText(clean);
          else setError('That came through silent. Try again.');
        })
        .catch(() => {
          setError('Could not finish on-device transcription. Try again.');
        })
        .finally(() => {
          reset();
        });
      return;
    }

    wanted.current = false;
    recogniser.current?.stop();
    recogniser.current = null;

    if (recorder.current?.state === 'recording') {
      recorder.current.stop();
      recorder.current = null;
      return;
    }

    const fallback = heard.current.trim();
    if (fallback) onText(fallback);
    reset();
  }, [onText, reset, state]);

  // Leaving the page mid-sentence must not leave the microphone open.
  useEffect(
    () => () => {
      cancelled.current = true;
      wanted.current = false;
      localSession.current?.abort();
      localSession.current = null;
      recogniser.current?.abort();
      if (recorder.current?.state === 'recording') recorder.current.stop();
      stream.current?.getTracks().forEach((track) => track.stop());
    },
    []
  );

  return {
    supported,
    localSupported,
    mode: effectiveMode,
    lang,
    setMode,
    setLang,
    state,
    downloading: state === 'downloading',
    downloadProgress,
    listening: state === 'listening',
    busy: state === 'transcribing',
    preview,
    error,
    start,
    stop,
    toggle: () => (state === 'idle' ? void start() : stop())
  };
}

const extensionFor = (mimeType: string) => {
  if (mimeType.includes('mp4')) return 'mp4';
  if (mimeType.includes('ogg')) return 'ogg';
  return 'webm';
};
