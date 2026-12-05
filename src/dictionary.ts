import type { RawVocabularyEntry } from './data.js';

export interface DictionaryData {
  entries: RawVocabularyEntry[];
  homographGroups: Record<string, string[]>;
}

export async function loadDictionary(): Promise<DictionaryData> {
  const mod = await import('./generated/levelVocabulary.json');
  const data = mod.default;
  return {
    entries: [
      ...(data.levels.A1 as RawVocabularyEntry[]),
      ...(data.levels.A2 as RawVocabularyEntry[]),
    ],
    homographGroups: data.homographGroups as Record<string, string[]>,
  };
}
