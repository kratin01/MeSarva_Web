import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mesarva.app',
  appName: 'MeSarva',
  webDir: 'dist',
  server: {
    // Serving from https://localhost on Android enables getUserMedia microphone
    // recording and standard secure-context APIs without cleartext HTTP.
    androidScheme: 'https',
    iosScheme: 'capacitor'
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: false,
      backgroundColor: '#F9FAF6',
      androidScaleType: 'CENTER_INSIDE',
      showSpinner: false
    },
    StatusBar: {
      overlaysWebView: false,
      backgroundColor: '#F9FAF6'
    },
    SocialLogin: {
      providers: {
        google: true,
        facebook: false,
        apple: false,
        twitter: false
      },
      logLevel: 1
    }
  }
};

export default config;
