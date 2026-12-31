/**
 * Persistent voice input preferences (on-device TinyASR vs cloud AI).
 *
 * Uses the existing `saarthios.*` browser storage prefix to match the rest of
 * MeSarva's client settings.
 */

export type VoiceMode = 'local' | 'cloud';

export interface VoiceLanguageOption {
  /** TinyASR language code passed to `tinyasr_session_new`. */
  code: string;
  label: string;
  hint: string;
  /** Model filename inside TelegramMessenger/TinyASR `models/` (without `.gz`). */
  file: string;
  /** Approximate gzipped download size in MB (cached locally after first download). */
  mb: number;
}

export const VOICE_LANGUAGES: readonly VoiceLanguageOption[] = [
  {
    code: 'en',
    label: 'English',
    hint: 'Fast, crisp English transcription',
    file: 'en-ru-uk.tzf',
    mb: 33.4
  },
  {
    code: 'hi',
    label: 'Hindi / Hinglish',
    hint: 'Hindi with inline English words and brands',
    file: 'hi-mr-ur.tzf',
    mb: 31.8
  },
  {
    code: 'mr',
    label: 'Marathi',
    hint: 'Marathi with inline English words',
    file: 'hi-mr-ur.tzf',
    mb: 31.8
  },
  {
    code: 'bn',
    label: 'Bengali',
    hint: 'Bengali with inline English words',
    file: 'bn.tzf',
    mb: 35.8
  },
  {
    code: 'gu',
    label: 'Gujarati',
    hint: 'Gujarati with inline English words',
    file: 'gu-bn-pa-si-or-as.tzf',
    mb: 38.3
  },
  {
    code: 'pa',
    label: 'Punjabi',
    hint: 'Punjabi with inline English words',
    file: 'gu-bn-pa-si-or-as.tzf',
    mb: 38.3
  },
  {
    code: 'ta',
    label: 'Tamil',
    hint: 'Tamil with inline English words',
    file: 'ta-te-kn-ml.tzf',
    mb: 38.7
  },
  {
    code: 'te',
    label: 'Telugu',
    hint: 'Telugu with inline English words',
    file: 'ta-te-kn-ml.tzf',
    mb: 38.7
  },
  {
    code: 'kn',
    label: 'Kannada',
    hint: 'Kannada with inline English words',
    file: 'ta-te-kn-ml.tzf',
    mb: 38.7
  },
  {
    code: 'ml',
    label: 'Malayalam',
    hint: 'Malayalam with inline English words',
    file: 'ta-te-kn-ml.tzf',
    mb: 38.7
  },
  {
    code: 'es',
    label: 'Spanish',
    hint: 'Spanish with inline English words',
    file: 'en-es-it-pt.tzf',
    mb: 32.2
  },
  {
    code: 'fr',
    label: 'French',
    hint: 'French with inline English words',
    file: 'fr-de.tzf',
    mb: 32.3
  },
  {
    code: 'de',
    label: 'German',
    hint: 'German with inline English words',
    file: 'fr-de.tzf',
    mb: 32.3
  },
  {
    code: 'ar',
    label: 'Arabic',
    hint: 'Arabic with inline English words',
    file: 'ar.tzf',
    mb: 31.3
  }
];

const MODE_KEY = 'saarthios.voice.mode';
const LANG_KEY = 'saarthios.voice.lang';
const EVENT_NAME = 'mesarva:voice-prefs';

export function voiceLanguageOption(code: string): VoiceLanguageOption {
  return VOICE_LANGUAGES.find((item) => item.code === code) ?? VOICE_LANGUAGES[0];
}

function defaultLanguage(): string {
  if (typeof navigator === 'undefined') return 'en';
  const base = String(navigator.language || 'en').split('-')[0].toLowerCase();
  return VOICE_LANGUAGES.some((item) => item.code === base) ? base : 'en';
}

export function getVoiceMode(): VoiceMode {
  try {
    const saved = localStorage.getItem(MODE_KEY);
    if (saved === 'local' || saved === 'cloud') return saved;
  } catch {
    // Ignore restricted storage.
  }
  return 'local';
}

export function setVoiceMode(mode: VoiceMode): void {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    // Ignore restricted storage.
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  }
}

export function getVoiceLanguage(): string {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && VOICE_LANGUAGES.some((item) => item.code === saved)) return saved;
  } catch {
    // Ignore restricted storage.
  }
  return defaultLanguage();
}

export function setVoiceLanguage(code: string): void {
  const valid = voiceLanguageOption(code).code;
  try {
    localStorage.setItem(LANG_KEY, valid);
  } catch {
    // Ignore restricted storage.
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  }
}

export function subscribeVoicePrefs(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(EVENT_NAME, onChange);
  return () => window.removeEventListener(EVENT_NAME, onChange);
}
