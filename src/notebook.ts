import { course } from './data.js';

export const notebookKey = 'hindiparichay-notebook-v1';

export interface PracticeEntry {
  writing: string;
  speakingNotes: string;
  writingCriteria: number[];
  speakingCriteria: number[];
}

export type PracticeNotebook = Record<string, PracticeEntry>;

export const emptyEntry = (): PracticeEntry => ({
  writing: '',
  speakingNotes: '',
  writingCriteria: [],
  speakingCriteria: [],
});

export function parseNotebook(raw: string | null): PracticeNotebook {
  if (raw === null) return {};
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid practice notebook.');
  }
  const result: PracticeNotebook = {};
  for (const [id, entry] of Object.entries(value)) {
    const unit = course.find((item) => item.id === id);
    if (!unit || !entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new Error('Unknown practice entry.');
    }
    const e = entry as PracticeEntry;
    if (
      typeof e.writing !== 'string' ||
      e.writing.length > 20000 ||
      typeof e.speakingNotes !== 'string' ||
      e.speakingNotes.length > 20000 ||
      !Array.isArray(e.writingCriteria) ||
      !e.writingCriteria.every(
        (n) => Number.isInteger(n) && n >= 0 && n < unit.writingPrompt.selfReviewCriteria.length,
      ) ||
      !Array.isArray(e.speakingCriteria) ||
      !e.speakingCriteria.every(
        (n) => Number.isInteger(n) && n >= 0 && n < unit.speakingPrompt.selfReviewCriteria.length,
      )
    ) {
      throw new Error('Invalid practice entry.');
    }
    result[id] = {
      writing: e.writing,
      speakingNotes: e.speakingNotes,
      writingCriteria: [...new Set(e.writingCriteria)],
      speakingCriteria: [...new Set(e.speakingCriteria)],
    };
  }
  return result;
}

export function editDraft(
  entry: PracticeEntry,
  kind: 'writing' | 'speaking',
  text: string,
): PracticeEntry {
  // Editing a saved response automatically clears prior self-review criteria.
  return kind === 'writing'
    ? { ...entry, writing: text.slice(0, 20000), writingCriteria: [] }
    : { ...entry, speakingNotes: text.slice(0, 20000), speakingCriteria: [] };
}
