import type { SupportLang } from './text.js';

export const preferencesKey = 'hindiparichay-preferences-v1';

export const readingFonts = {
  system: {
    label: 'System Devanagari and sans',
    family: '"Noto Sans Devanagari", "Kohinoor Devanagari", "Devanagari Sangam MN", "Noto Sans", system-ui, -apple-system, sans-serif',
  },
  book: {
    label: 'Book Devanagari and serif',
    family: '"Noto Serif Devanagari", "Noto Sans Devanagari", Georgia, "Times New Roman", serif',
  },
  spacious: {
    label: 'Spacious sans',
    family: '"Noto Sans Devanagari", "Noto Sans", Verdana, Geneva, sans-serif',
  },
} as const;

export interface Preferences {
  font: keyof typeof readingFonts;
  size: number;
  lineHeight: 'golden' | 'relaxed';
  rate: number;
  speechMode: 'continuous' | 'words';
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
}

export const defaultPreferences: Preferences = {
  font: 'system',
  size: 20,
  lineHeight: 'golden',
  rate: 0.85,
  speechMode: 'continuous',
  supportLang: 'both',
  showLatin: true,
  showCyrillic: true,
};

export const sizePresets = [
  { size: 18, label: 'Compact' },
  { size: 20, label: 'Comfort' },
  { size: 22, label: 'Large' },
  { size: 24, label: 'Extra large' },
] as const;

export function parsePreferences(raw: string | null): Preferences {
  if (raw === null) return { ...defaultPreferences };
  const value: unknown = JSON.parse(raw);
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Invalid reading/audio settings.');
  }
  const p = value as Record<string, unknown>;
  if (
    !(p.font === 'system' || p.font === 'book' || p.font === 'spacious') ||
    typeof p.size !== 'number' ||
    !Number.isInteger(p.size) ||
    p.size < 18 ||
    p.size > 24 ||
    !(p.lineHeight === 'golden' || p.lineHeight === 'relaxed') ||
    typeof p.rate !== 'number' ||
    !Number.isFinite(p.rate) ||
    p.rate < 0.5 ||
    p.rate > 1.5 ||
    !(p.speechMode === 'continuous' || p.speechMode === 'words') ||
    !(p.supportLang === 'both' || p.supportLang === 'en' || p.supportLang === 'ru') ||
    typeof p.showLatin !== 'boolean' ||
    typeof p.showCyrillic !== 'boolean'
  ) {
    throw new Error('Invalid reading/audio settings.');
  }
  return {
    font: p.font,
    size: p.size,
    lineHeight: p.lineHeight,
    rate: p.rate,
    speechMode: p.speechMode,
    supportLang: p.supportLang,
    showLatin: p.showLatin,
    showCyrillic: p.showCyrillic,
  };
}
