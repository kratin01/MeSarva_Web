/**
 * Voice input settings: switch between private on-device TinyASR (WebAssembly)
 * and cloud AI transcription, pick a language, or clear cached voice models.
 */
import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/States';
import {
  clearTinyAsrCache,
  isTinyAsrSupported,
  listCachedTinyAsrModels,
  prepareTinyAsrModel,
  type CachedModelInfo,
  type TinyAsrDownloadProgress
} from '@/lib/tinyAsr';
import {
  VOICE_LANGUAGES,
  getVoiceLanguage,
  getVoiceMode,
  setVoiceLanguage,
  setVoiceMode,
  subscribeVoicePrefs,
  voiceLanguageOption,
  type VoiceMode
} from '@/lib/voicePrefs';

export function VoiceCard() {
  const supported = isTinyAsrSupported();
  const [mode, setModeState] = useState<VoiceMode>(() => getVoiceMode());
  const [lang, setLangState] = useState<string>(() => getVoiceLanguage());
  const [cached, setCached] = useState<CachedModelInfo[]>([]);
  const [progress, setProgress] = useState<TinyAsrDownloadProgress | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const refreshCache = () => {
    void listCachedTinyAsrModels().then(setCached).catch(() => setCached([]));
  };

  useEffect(() => {
    refreshCache();
    return subscribeVoicePrefs(() => {
      setModeState(getVoiceMode());
      setLangState(getVoiceLanguage());
    });
  }, []);

  const selected = voiceLanguageOption(lang);
  const isCurrentCached = cached.some((item) => item.file === selected.file);
  const totalCachedMb = Math.round(cached.reduce((sum, item) => sum + item.sizeMb, 0) * 10) / 10;

  const chooseMode = (next: VoiceMode) => {
    setVoiceMode(next);
    setModeState(next);
    setNotice(null);
  };

  const chooseLang = (next: string) => {
    setVoiceLanguage(next);
    setLangState(next);
    setNotice(null);
  };

  const downloadNow = async () => {
    setBusy(true);
    setNotice(null);
    setProgress(null);
    try {
      await prepareTinyAsrModel(lang, setProgress);
      refreshCache();
      setNotice(`${selected.label} model is ready on this device.`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not download the voice model.');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const clearModels = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await clearTinyAsrCache();
      setCached([]);
      setNotice('Downloaded voice models cleared from this device.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card
      title="Voice input"
      description="Speak in chat using private on-device TinyASR or cloud AI transcription."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={!supported}
            onClick={() => chooseMode('local')}
            className={`rounded-xl border px-3.5 py-3 text-left transition disabled:opacity-50 ${
              mode === 'local' && supported
                ? 'border-brand-300 bg-brand-50/70 text-ink'
                : 'border-line bg-surface text-muted hover:bg-canvas hover:text-ink'
            }`}
          >
            <p className="text-sm font-medium text-ink">Private on-device (TinyASR)</p>
            <p className="mt-0.5 text-xs text-muted">
              Runs locally in your browser or app. Audio never leaves your device.
            </p>
          </button>

          <button
            type="button"
            onClick={() => chooseMode('cloud')}
            className={`rounded-xl border px-3.5 py-3 text-left transition ${
              mode === 'cloud' || !supported
                ? 'border-brand-300 bg-brand-50/70 text-ink'
                : 'border-line bg-surface text-muted hover:bg-canvas hover:text-ink'
            }`}
          >
            <p className="text-sm font-medium text-ink">Cloud AI</p>
            <p className="mt-0.5 text-xs text-muted">
              Uploads clip to your configured AI provider (best for heavy multi-language mixes).
            </p>
          </button>
        </div>

        {mode === 'local' && supported && (
          <div className="space-y-3 border-t border-line pt-3">
            <div>
              <label className="label" htmlFor="voice-lang">
                Spoken language
              </label>
              <select
                id="voice-lang"
                className="input"
                value={lang}
                disabled={busy}
                onChange={(e) => chooseLang(e.target.value)}
              >
                {VOICE_LANGUAGES.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label} (~{opt.mb} MB one-time)
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-muted">{selected.hint}.</p>
            </div>

            {progress && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Downloading {progress.label}...</span>
                  <span className="tabular-nums">
                    {progress.loadedMb} / {progress.totalMb} MB
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all duration-200"
                    style={{ width: `${Math.max(4, progress.percent)}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span>
                {isCurrentCached
                  ? `${selected.label} model cached locally (${totalCachedMb} MB total).`
                  : totalCachedMb > 0
                    ? `${totalCachedMb} MB cached on this device. ${selected.label} downloads on first tap.`
                    : `Downloads ~${selected.mb} MB once when you first tap the mic.`}
              </span>
              <div className="flex items-center gap-2">
                {!isCurrentCached && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void downloadNow()}
                    className="btn-ghost px-3 py-1.5 text-xs"
                  >
                    {busy && <Spinner className="h-3.5 w-3.5" />}
                    Download now
                  </button>
                )}
                {cached.length > 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void clearModels()}
                    className="btn-quiet px-2.5 py-1.5 text-xs"
                  >
                    Clear models
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {!supported && (
          <p className="text-xs text-muted">
            On-device voice requires WebAssembly and microphone support in this browser. Cloud AI
            voice will be used instead.
          </p>
        )}

        {notice && <p className="text-xs text-ink">{notice}</p>}
      </div>
    </Card>
  );
}
