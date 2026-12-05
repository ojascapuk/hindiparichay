import { allWords, course, rawAllChecks, type Word, type WordClass } from './data.js';
import type { CefrLevel } from './levels.js';
import { forgeTargets, morphologyQuestions } from './relations.js';
import type { BilingualText, SupportLang } from './text.js';

export type GameMode = 'meaning' | 'sort' | 'build';
export const gameParts = ['noun', 'verb', 'adjective', 'adverb'] as const;

export interface GameQuestion {
  id: string;
  prompt: BilingualText;
  options: { hi?: string; en?: string; ru?: string }[];
  correctIndex: number;
  explanation: BilingualText;
  audioText?: string;
}

export interface VocabularyGameFilters {
  level: CefrLevel;
  topic: string;
  pos: string;
}

export function vocabularyGamePool(
  mode: 'meaning' | 'sort',
  filters: VocabularyGameFilters,
  words: readonly Word[] = allWords,
): Word[] {
  return words.filter(
    (word) =>
      gameParts.some((part) => part === word.pos) &&
      word.level === filters.level &&
      (mode === 'sort' ||
        ((filters.topic === 'all' || word.topic === filters.topic) &&
          (filters.pos === 'all' || word.pos === filters.pos))),
  );
}

export function canSort(pool: readonly Word[]): boolean {
  return new Set(pool.filter((w) => gameParts.some((p) => p === w.pos)).map((w) => w.pos)).size >= 2;
}

export function shuffled<T>(items: readonly T[], random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function sortingRound(pool: readonly Word[], random = Math.random): GameQuestion[] {
  if (!canSort(pool)) {
    throw new Error('Sorting practice needs at least two word classes in its published word bank.');
  }
  const groups = shuffled(
    gameParts.map((pos) => shuffled(pool.filter((w) => w.pos === pos), random)).filter((g) => g.length),
    random,
  );
  const words: Word[] = [];
  while (words.length < 10 && groups.some((g) => g.length)) {
    for (const group of groups) {
      const word = group.pop();
      if (word) words.push(word);
      if (words.length === 10) break;
    }
  }
  return shuffled(words, random).map((word) => sortQuestion(word, random));
}

export function meaningQuestion(
  word: Word,
  random = Math.random,
  _supportLang: SupportLang = 'both',
): GameQuestion {
  const sameLevelSamePos = shuffled(
    allWords.filter(
      (other) =>
        other.level === word.level &&
        other.pos === word.pos &&
        other.en !== word.en &&
        other.ru !== word.ru &&
        other.hi !== word.hi,
    ),
    random,
  );
  const fallbackPool = shuffled(
    allWords.filter(
      (other) =>
        other.pos === word.pos &&
        other.en !== word.en &&
        other.ru !== word.ru &&
        other.hi !== word.hi,
    ),
    random,
  );
  const distractors: Word[] = [];
  const seenEn = new Set([word.en]);
  const seenRu = new Set([word.ru]);
  for (const candidate of [...sameLevelSamePos, ...fallbackPool]) {
    if (!seenEn.has(candidate.en) && !seenRu.has(candidate.ru)) {
      distractors.push(candidate);
      seenEn.add(candidate.en);
      seenRu.add(candidate.ru);
    }
    if (distractors.length === 3) break;
  }
  if (distractors.length < 3) {
    throw new Error(`Not enough distinct choices for ${word.id}.`);
  }
  const combined = shuffled([word, ...distractors], random);
  const correctIndex = combined.findIndex((item) => item.id === word.id);
  return {
    id: `meaning:${word.id}`,
    prompt: {
      en: `In the ${word.topic} topic, choose the meaning of «${word.hi}» (${word.latinApprox}):`,
      ru: `В теме «${word.topic}» выберите значение слова «${word.hi}» (${word.cyrillicApprox}):`,
    },
    options: combined.map((item) => ({ en: item.en, ru: item.ru })),
    correctIndex,
    audioText: word.hi,
    explanation: {
      en: `${word.hi} — ${word.en}. ${word.note}`,
      ru: `${word.hi} — ${word.ru}. ${word.note}`,
    },
  };
}

export function sortQuestion(word: Word, random = Math.random): GameQuestion {
  if (!gameParts.some((pos) => pos === word.pos)) {
    throw new Error('Part-of-speech game supports nouns, verbs, adjectives and adverbs only.');
  }
  const opts = shuffled([...gameParts], random);
  const labelsRu: Record<(typeof gameParts)[number], string> = {
    noun: 'Существительное',
    verb: 'Глагол',
    adjective: 'Прилагательное',
    adverb: 'Наречие',
  };
  return {
    id: `sort:${word.id}`,
    prompt: {
      en: `What word class is «${word.hi}» (${word.en})?`,
      ru: `К какой части речи относится «${word.hi}» (${word.ru})?`,
    },
    options: opts.map((pos) => ({
      en: pos[0].toUpperCase() + pos.slice(1),
      ru: labelsRu[pos],
    })),
    correctIndex: opts.indexOf(word.pos as (typeof gameParts)[number]),
    audioText: word.hi,
    explanation: {
      en: `${word.hi} functions here as a ${word.pos}. ${word.note}`,
      ru: `${word.hi} выступает здесь как ${labelsRu[word.pos as (typeof gameParts)[number]].toLowerCase()}. ${word.note}`,
    },
  };
}

export const questionIds = new Set<string>([
  ...rawAllChecks.map((q) => q.id),
  ...morphologyQuestions.map((q) => q.id),
  ...forgeTargets.map((ft) => ft.id),
  ...allWords.map((w) => `meaning:${w.id}`),
  ...allWords.filter((w) => gameParts.some((p) => p === w.pos)).map((w) => `sort:${w.id}`),
]);

export function credit(solved: string[], id: string): string[] {
  if (!questionIds.has(id)) {
    throw new Error(`Unrecognised learning challenge: ${id}`);
  }
  return solved.includes(id) ? solved : [...solved, id];
}

export const xpFor = (solved: string[]) => new Set(solved).size * 10;

export function badgesFor(solved: string[]) {
  const ids = new Set(solved);
  return [
    {
      title: 'First spark',
      detail: 'Solve one unique challenge',
      earned: ids.size >= 1,
    },
    {
      title: 'Word collector',
      detail: 'Solve 20 meaning challenges',
      earned: [...ids].filter((id) => id.startsWith('meaning:')).length >= 20,
    },
    {
      title: 'Pattern spotter',
      detail: 'Solve 20 part-of-speech challenges',
      earned: [...ids].filter((id) => id.startsWith('sort:')).length >= 20,
    },
    {
      title: 'Root explorer',
      detail: 'Solve 10 pattern detective puzzles or word forge builds',
      earned:
        [...ids].filter(
          (id) => id.startsWith('forge:') || morphologyQuestions.some((q) => q.id === id),
        ).length >= 10,
    },
    {
      title: 'Foundation gardener',
      detail: 'Clear the grammar checks in 10 foundation units',
      earned: course.filter((u) => u.checks.every((q) => ids.has(q.id))).length >= 10,
    },
  ];
}

export const wordClassCounts = (level: CefrLevel): Partial<Record<WordClass, number>> => {
  const counts: Partial<Record<WordClass, number>> = {};
  for (const w of allWords) {
    if (w.level === level) counts[w.pos] = (counts[w.pos] ?? 0) + 1;
  }
  return counts;
};
