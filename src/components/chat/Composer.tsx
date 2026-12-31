/** The text box at the bottom of the chat. Enter sends, Shift+Enter adds a line. */
import { useCallback, useEffect, useRef } from 'react';
import { MicIcon, SendIcon, StopIcon } from '@/components/ui/Icons';
import { Spinner } from '@/components/ui/States';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { voiceLanguageOption } from '@/lib/voicePrefs';

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
  sending?: boolean;
  placeholder?: string;
}

export function Composer({
  value,
  onChange,
  onSend,
  disabled,
  sending,
  placeholder = 'Tell me what happened…'
}: ComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  // Read through a ref so appending never depends on a stale `value`, which
  // would drop words when two results arrive in the same tick.
  const latest = useRef(value);
  latest.current = value;

  const appendSpoken = useCallback(
    (text: string) => {
      const existing = latest.current.trimEnd();
      const next = existing ? `${existing} ${text}` : text;
      latest.current = next;
      onChange(next);
      ref.current?.focus();
    },
    [onChange]
  );

  const voice = useVoiceInput({ onText: appendSpoken });

  // Grow with the content instead of scrolling inside a fixed box.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value, voice.preview]);

  const busy = Boolean(disabled) || sending;
  const activeLang = voiceLanguageOption(voice.lang);

  const cycleVoiceQuick = () => {
    if (!voice.localSupported || voice.listening || voice.downloading || voice.busy) return;
    // Quick 1-tap cycle right above the mic: On-device English -> Hindi/Hinglish -> Cloud AI.
    if (voice.mode === 'local' && voice.lang === 'en') {
      voice.setLang('hi');
    } else if (voice.mode === 'local') {
      voice.setMode('cloud');
    } else {
      voice.setMode('local');
      voice.setLang('en');
    }
  };

  return (
    <div className="space-y-1.5">
      {voice.error && (
        <p className="px-1 text-xs text-expense" role="status">
          {voice.error}
        </p>
      )}
      {voice.downloading && (
        <div className="space-y-1 px-1" role="status">
          <div className="flex items-center justify-between gap-2 text-xs text-muted">
            <span className="truncate">
              {voice.downloadProgress
                ? `Downloading private ${voice.downloadProgress.label} voice model (one-time)...`
                : 'Preparing private on-device voice...'}
            </span>
            {voice.downloadProgress && (
              <span className="shrink-0 tabular-nums">
                {voice.downloadProgress.loadedMb} / {voice.downloadProgress.totalMb} MB
              </span>
            )}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-brand-600 transition-all duration-200"
              style={{ width: `${Math.max(4, voice.downloadProgress?.percent ?? 8)}%` }}
            />
          </div>
        </div>
      )}
      {voice.listening && (
        <p className="flex items-center gap-2 px-1 text-xs text-muted" role="status">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-expense/60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-expense" />
          </span>
          {voice.mode === 'local' && (
            <span className="shrink-0 rounded-full border border-brand-200 bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700">
              On-device · {activeLang.label}
            </span>
          )}
          <span className="truncate">
            {voice.preview || 'Listening… speak naturally, in any language.'}
          </span>
        </p>
      )}
      {voice.busy && (
        <p className="px-1 text-xs text-muted" role="status">
          {voice.mode === 'local' ? 'Finalising on device…' : 'Writing that down properly…'}
        </p>
      )}

      <div className="flex items-end gap-2 rounded-2xl border border-line bg-surface p-2 shadow-card transition focus-within:border-brand-300 focus-within:ring-2 focus-within:ring-brand-100">
        <textarea
          ref={ref}
          rows={1}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              if (!busy && !voice.listening && !voice.downloading && !voice.busy && value.trim()) {
                onSend();
              }
            }
          }}
          className="max-h-40 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-ink placeholder:text-muted/70 focus:outline-none disabled:opacity-60"
        />

        {voice.supported && (
          <div className="flex items-center gap-1">
            {voice.localSupported && !voice.listening && !voice.downloading && !voice.busy && (
              <button
                type="button"
                onClick={cycleVoiceQuick}
                disabled={busy}
                title="Switch voice mode (On-device English, Hindi / Hinglish, or Cloud AI). More languages in Settings."
                className="hidden h-9 items-center rounded-xl border border-line bg-canvas/70 px-2.5 text-[11px] font-medium text-muted transition hover:border-brand-200 hover:text-ink disabled:opacity-40 sm:inline-flex"
              >
                {voice.mode === 'local' ? `Local · ${activeLang.code.toUpperCase()}` : 'Cloud'}
              </button>
            )}
            <button
              type="button"
              onClick={voice.toggle}
              disabled={busy || voice.busy}
              aria-label={
                voice.downloading
                  ? 'Cancel voice model download'
                  : voice.listening
                    ? 'Stop recording'
                    : 'Speak your message'
              }
              aria-pressed={voice.listening}
              title={
                voice.downloading
                  ? 'Cancel download'
                  : voice.listening
                    ? 'Stop'
                    : voice.mode === 'local'
                      ? `Speak on-device (${activeLang.label}, audio stays private)`
                      : 'Speak (Cloud AI)'
              }
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition disabled:cursor-not-allowed disabled:opacity-40 ${
                voice.listening
                  ? 'border-expense/30 bg-expense/10 text-expense'
                  : voice.downloading
                    ? 'border-brand-200 bg-brand-50 text-brand-700'
                    : 'border-line bg-surface text-muted hover:bg-canvas hover:text-ink'
              }`}
            >
              {voice.busy || voice.downloading ? (
                <Spinner className="h-4 w-4" />
              ) : voice.listening ? (
                <StopIcon className="h-3.5 w-3.5" />
              ) : (
                <MicIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onSend}
          disabled={busy || voice.listening || voice.downloading || voice.busy || !value.trim()}
          aria-label="Send message"
          className="brand-solid flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition disabled:cursor-not-allowed disabled:opacity-40"
        >
          {sending ? <Spinner className="h-4 w-4" /> : <SendIcon className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
