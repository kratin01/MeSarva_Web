import { beforeEach, expect, it } from 'vitest';
import { formatTinyAsrWords } from './tinyAsr';
import {
  VOICE_LANGUAGES,
  getVoiceLanguage,
  getVoiceMode,
  setVoiceLanguage,
  setVoiceMode,
  subscribeVoicePrefs,
  voiceLanguageOption
} from './voicePrefs';

beforeEach(() => {
  localStorage.clear();
});

it('joins TinyASR word tokens cleanly while honouring joined tokens and punctuation', () => {
  expect(
    formatTinyAsrWords([
      { text: 'Paid' },
      { text: '250' },
      { text: 'for' },
      { text: 'lunch' },
      { text: ',', join: true },
      { text: '80' },
      { text: 'for' },
      { text: 'auto' },
      { text: '.', join: true }
    ])
  ).toBe('Paid 250 for lunch, 80 for auto.');

  expect(formatTinyAsrWords([])).toBe('');
});

it('persists voice mode and language preferences and notifies listeners', () => {
  let notified = 0;
  const unsub = subscribeVoicePrefs(() => {
    notified += 1;
  });

  expect(getVoiceMode()).toBe('local');
  setVoiceMode('cloud');
  expect(getVoiceMode()).toBe('cloud');

  setVoiceLanguage('hi');
  expect(getVoiceLanguage()).toBe('hi');
  expect(voiceLanguageOption('hi').file).toBe('hi-mr-ur.tzf');

  // Unknown language codes fall back safely to English.
  setVoiceLanguage('unknown-code');
  expect(getVoiceLanguage()).toBe('en');
  expect(notified).toBe(3);

  // Every listed language maps to a real .tzf file with a positive download size.
  for (const opt of VOICE_LANGUAGES) {
    expect(opt.file.endsWith('.tzf')).toBe(true);
    expect(opt.mb).toBeGreaterThan(10);
  }
  unsub();
});
