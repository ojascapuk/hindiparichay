export type SupportLang = 'both' | 'en' | 'ru';

export interface BilingualText {
  en: string;
  ru: string;
}

export function nfc(value: string): string {
  return value.normalize('NFC');
}

export function pickText(text: BilingualText | undefined, supportLang: SupportLang): string {
  if (!text) return '';
  if (supportLang === 'en') return text.en;
  if (supportLang === 'ru') return text.ru;
  return `${text.en} · ${text.ru}`;
}

export function bilingualEntries(
  text: BilingualText | undefined,
  supportLang: SupportLang,
): { lang: 'en' | 'ru'; label: string; value: string }[] {
  if (!text) return [];
  const items: { lang: 'en' | 'ru'; label: string; value: string }[] = [];
  if ((supportLang === 'en' || supportLang === 'both') && text.en) {
    items.push({ lang: 'en', label: 'EN', value: text.en });
  }
  if ((supportLang === 'ru' || supportLang === 'both') && text.ru) {
    items.push({ lang: 'ru', label: 'RU', value: text.ru });
  }
  return items;
}
