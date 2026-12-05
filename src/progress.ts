import { questionIds } from './academy.js';
import { allWords, lessons, wordById } from './data.js';
import { flashcardIds, type Review } from './flashcards.js';

export type { Review };

export interface Progress {
  completed: string[];
  reviews: Record<string, Review>;
  days: Record<string, number[]>;
  solved: string[];
  flashcards?: Record<string, Review>;
  dictionaryQueue?: string[];
}

export const emptyProgress = (): Progress => ({
  completed: [],
  reviews: {},
  days: {},
  solved: [],
  dictionaryQueue: [],
});

export const storageKey = 'hindiparichay-progress-v1';

export function dayKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

export function schedule(
  previous: Review | undefined,
  remembered: boolean,
  now = Date.now(),
): Review {
  const successes = remembered ? (previous?.successes ?? 0) + 1 : 0;
  const interval = remembered ? (successes === 1 ? 1 : successes === 2 ? 3 : 7) : 0;
  return {
    interval,
    successes,
    due: now + (remembered ? interval * 86_400_000 : 60_000),
  };
}

export function parseProgress(raw: string | null): Progress {
  if (raw === null) return emptyProgress();
  const data: unknown = JSON.parse(raw);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Invalid saved progress.');
  }
  const p = data as Partial<Progress>;
  const lessonIds = new Set(lessons.map((l) => l.id));
  const validReview = (r: Review) =>
    r &&
    typeof r === 'object' &&
    Number.isFinite(r.due) &&
    r.due >= 0 &&
    Number.isInteger(r.interval) &&
    [0, 1, 3, 7].includes(r.interval) &&
    Number.isInteger(r.successes) &&
    r.successes >= 0;

  if (
    !Array.isArray(p.completed) ||
    !p.completed.every((id) => typeof id === 'string' && lessonIds.has(id)) ||
    !p.reviews ||
    typeof p.reviews !== 'object' ||
    Array.isArray(p.reviews) ||
    !Object.entries(p.reviews).every(([id, r]) => wordById.has(id) && validReview(r)) ||
    !p.days ||
    typeof p.days !== 'object' ||
    Array.isArray(p.days) ||
    !Object.entries(p.days).every(
      ([day, tasks]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(day) &&
        Array.isArray(tasks) &&
        tasks.every((n) => Number.isInteger(n) && n >= 0 && n < 4),
    ) ||
    (p.solved !== undefined &&
      (!Array.isArray(p.solved) ||
        !p.solved.every((id) => typeof id === 'string' && questionIds.has(id)))) ||
    (p.flashcards !== undefined &&
      (!p.flashcards ||
        typeof p.flashcards !== 'object' ||
        Array.isArray(p.flashcards) ||
        !Object.entries(p.flashcards).every(
          ([id, review]) => flashcardIds.has(id) && validReview(review),
        ))) ||
    (p.dictionaryQueue !== undefined &&
      (!Array.isArray(p.dictionaryQueue) ||
        !p.dictionaryQueue.every((id) => typeof id === 'string' && wordById.has(id))))
  ) {
    throw new Error('Saved progress has an unrecognised format.');
  }

  return {
    completed: [...new Set(p.completed)],
    reviews: p.reviews,
    days: Object.fromEntries(
      Object.entries(p.days).map(([day, tasks]) => [day, [...new Set(tasks)]]),
    ),
    solved: [...new Set(p.solved ?? [])],
    ...(p.flashcards === undefined ? {} : { flashcards: p.flashcards }),
    dictionaryQueue: [...new Set(p.dictionaryQueue ?? [])],
  };
}

export function getStreak(days: Progress['days'], now = new Date()): number {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (new Set(days[dayKey(date)] ?? []).size < 4) date.setDate(date.getDate() - 1);
  let count = 0;
  while (new Set(days[dayKey(date)] ?? []).size === 4) {
    count++;
    date.setDate(date.getDate() - 1);
  }
  return count;
}

export function dueWords(progress: Progress, now = Date.now()) {
  return allWords
    .filter((w) => progress.reviews[w.id] && progress.reviews[w.id].due <= now)
    .sort((a, b) => progress.reviews[a.id].due - progress.reviews[b.id].due);
}
