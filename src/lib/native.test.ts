import { beforeEach, expect, it, vi } from 'vitest';
import { Capacitor } from '@capacitor/core';
import { isNativeApp, nativePlatform } from './native';

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: vi.fn(),
    getPlatform: vi.fn()
  }
}));

beforeEach(() => {
  vi.clearAllMocks();
});

it('reports web cleanly when running in a standard browser', () => {
  vi.mocked(Capacitor.isNativePlatform).mockReturnValue(false);
  vi.mocked(Capacitor.getPlatform).mockReturnValue('web');
  expect(isNativeApp()).toBe(false);
  expect(nativePlatform()).toBe('web');
});

it('identifies Android and iOS Capacitor containers accurately', () => {
  vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true);
  vi.mocked(Capacitor.getPlatform).mockReturnValue('android');
  expect(isNativeApp()).toBe(true);
  expect(nativePlatform()).toBe('android');

  vi.mocked(Capacitor.getPlatform).mockReturnValue('ios');
  expect(nativePlatform()).toBe('ios');
});
