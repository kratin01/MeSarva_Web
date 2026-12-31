/**
 * The "Continue with Google" button.
 *
 * - On Web: loads Google Identity Services on demand and lets Google render
 *   the branded button.
 * - On Native (Android/iOS Capacitor): Google blocks web GSI inside WebViews,
 *   so we trigger native Google Sign-In via Credential Manager / iOS SDK and
 *   pass the resulting ID token to the exact same backend endpoint.
 */
import { useEffect, useRef, useState } from 'react';
import { isNativeApp, nativeGoogleSignIn } from '@/lib/native';

const SCRIPT_ID = 'google-identity-services';
const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

/** Loads the script once, even if several components ask for it. */
let scriptPromise: Promise<void> | null = null;

function loadGoogleScript(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    const script = existing ?? document.createElement('script');

    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('Could not load Google sign-in.'));
    };

    if (!existing) document.head.appendChild(script);
  });

  return scriptPromise;
}

interface GoogleButtonProps {
  clientId: string;
  onCredential: (credential: string) => void;
  onError: (message: string) => void;
  disabled?: boolean;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.02c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.12A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.26A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.55.37-2.26V6.62H1.27a12 12 0 0 0 0 10.76l4-3.12Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4 3.12c.95-2.85 3.6-4.97 6.73-4.97Z"
      />
    </svg>
  );
}

export function GoogleButton({ clientId, onCredential, onError, disabled }: GoogleButtonProps) {
  const native = isNativeApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(native);
  const [signingIn, setSigningIn] = useState(false);

  // Keeps the latest callbacks without re-rendering Google's button.
  const handlers = useRef({ onCredential, onError });
  handlers.current = { onCredential, onError };

  useEffect(() => {
    if (native) return undefined;
    let cancelled = false;

    loadGoogleScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.google) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: ({ credential }) => handlers.current.onCredential(credential)
        });

        containerRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(containerRef.current, {
          type: 'standard',
          /**
           * `outline` in both themes. Google's dark variants paint a white chip
           * behind the logo on a cool grey (#202124) body, which against this
           * app's warm charcoal card reads as a flat slab with a bright block
           * stuck to it — and the only way to soften it is overriding Google's
           * obfuscated class names, which breaks the moment they change.
           */
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'center',
          width: containerRef.current.offsetWidth || 320
        });

        setReady(true);
      })
      .catch((error: Error) => {
        if (!cancelled) handlers.current.onError(error.message);
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, native]);

  if (native) {
    const startNativeGoogle = async () => {
      setSigningIn(true);
      try {
        const idToken = await nativeGoogleSignIn(clientId);
        handlers.current.onCredential(idToken);
      } catch (err) {
        const message = err instanceof Error ? err.message : '';
        if (!/cancel/i.test(message)) {
          handlers.current.onError(
            message || 'Could not sign in with Google. Please try email and password.'
          );
        }
      } finally {
        setSigningIn(false);
      }
    };

    return (
      <button
        type="button"
        disabled={disabled || signingIn}
        onClick={() => void startNativeGoogle()}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-line bg-surface px-4 text-sm font-medium text-ink shadow-sm transition hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-50"
      >
        <GoogleMark />
        <span>{signingIn ? 'Connecting to Google...' : 'Continue with Google'}</span>
      </button>
    );
  }

  return (
    <div className="relative">
      {/* Google draws into this node. Height is reserved so the form does not jump. */}
      <div ref={containerRef} className="flex h-10 justify-center" />

      {/* Matches Google's own 4px corner, so nothing changes shape as it loads. */}
      {!ready && (
        <div className="absolute inset-0 animate-pulse rounded border border-line bg-canvas" />
      )}

      {disabled && <div className="absolute inset-0 cursor-not-allowed rounded bg-canvas/60" />}
    </div>
  );
}
