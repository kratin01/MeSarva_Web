/**
 * Thin bridge to Capacitor native APIs (Android & iOS).
 *
 * Every plugin is dynamically imported only inside native builds so the web
 * bundle stays lean, SSR prerendering stays clean, and a single React codebase
 * serves Web, Android and iOS.
 */
import { Capacitor } from '@capacitor/core';

export const DEFAULT_NATIVE_API_ORIGIN = 'https://mesarva.com';

export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function nativePlatform(): 'android' | 'ios' | 'web' {
  try {
    const platform = Capacitor.getPlatform();
    if (platform === 'android' || platform === 'ios') return platform;
    return 'web';
  } catch {
    return 'web';
  }
}

export async function syncNativeStatusBar(theme: 'light' | 'dark'): Promise<void> {
  if (!isNativeApp()) return;
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    // Style.Dark renders light icons for dark backgrounds; Style.Light renders dark icons.
    await StatusBar.setStyle({ style: theme === 'dark' ? Style.Dark : Style.Light });
    if (nativePlatform() === 'android') {
      await StatusBar.setBackgroundColor({
        color: theme === 'dark' ? '#091613' : '#F9FAF6'
      });
    }
  } catch {
    // Best effort: never break theme switching if a device ignores status bar APIs.
  }
}

let splashHidden = false;

export async function hideNativeSplash(): Promise<void> {
  if (!isNativeApp() || splashHidden) return;
  splashHidden = true;
  try {
    const { SplashScreen } = await import('@capacitor/splash-screen');
    await SplashScreen.hide({ fadeOutDuration: 220 });
  } catch {
    // Ignore if already hidden.
  }
}

/**
 * Maps Android's hardware/gesture back button to in-app navigation so pressing
 * Back moves to the previous screen instead of exiting the app immediately.
 * Return `true` from `onBack` when handled; return `false` to exit the app.
 */
export function bindNativeBackButton(onBack: () => boolean): () => void {
  if (!isNativeApp() || nativePlatform() !== 'android') return () => {};
  let disposed = false;
  let removeHandle: (() => Promise<void>) | null = null;

  void import('@capacitor/app')
    .then(async ({ App }) => {
      if (disposed) return;
      const listener = await App.addListener('backButton', () => {
        if (!onBack()) void App.exitApp();
      });
      if (disposed) {
        await listener.remove();
        return;
      }
      removeHandle = () => listener.remove();
    })
    .catch(() => {});

  return () => {
    disposed = true;
    if (removeHandle) void removeHandle();
  };
}

let initializedGoogleClientId: string | null = null;

/**
 * Native Google Sign-In via Android Credential Manager / iOS Google SDK.
 * Returns the exact Google ID token string expected by `POST /api/auth/google`.
 */
export async function nativeGoogleSignIn(webClientId: string): Promise<string> {
  const { SocialLogin } = await import('@capgo/capacitor-social-login');

  if (initializedGoogleClientId !== webClientId) {
    const iosClientId = (import.meta.env.VITE_GOOGLE_IOS_CLIENT_ID ?? '').trim();
    await SocialLogin.initialize({
      google: {
        webClientId,
        ...(iosClientId ? { iOSClientId: iosClientId, iOSServerClientId: webClientId } : {})
      }
    });
    initializedGoogleClientId = webClientId;
  }

  const response = await SocialLogin.login({
    provider: 'google',
    options: {}
  });

  const result = response?.result as { idToken?: string | null } | undefined;
  if (!result?.idToken) {
    throw new Error('Google sign-in did not return a verification token. Please try again.');
  }
  return result.idToken;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const value = typeof reader.result === 'string' ? reader.result : '';
      const comma = value.indexOf(',');
      resolve(comma >= 0 ? value.slice(comma + 1) : value);
    };
    reader.onerror = () => reject(new Error('Could not prepare that file for saving.'));
    reader.readAsDataURL(blob);
  });
}

function safeFilename(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^_+|_+$/g, '');
  return cleaned || 'mesarva-report.xlsx';
}

/**
 * Saves an API-downloaded report into the app cache and opens the native Share
 * sheet so Android/iOS users can save to Files, open in Excel/Sheets, or send it.
 */
export async function nativeSaveAndShareFile(blob: Blob, filename: string): Promise<void> {
  const [{ Directory, Filesystem }, { Share }] = await Promise.all([
    import('@capacitor/filesystem'),
    import('@capacitor/share')
  ]);

  const path = safeFilename(filename);
  const data = await blobToBase64(blob);
  const written = await Filesystem.writeFile({
    path,
    data,
    directory: Directory.Cache,
    recursive: true
  });

  await Share.share({
    title: path,
    url: written.uri,
    dialogTitle: 'Save or share report'
  });
}
