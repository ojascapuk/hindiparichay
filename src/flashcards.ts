import { allWords, course } from './data.js';
import { grammarNodes } from './grammarAtlas.js';
import type { BilingualText } from './text.js';

export const flashcardLevels = ['A1', 'A2'] as const;
export type FlashcardLevel = (typeof flashcardLevels)[number];
export type CardKind = 'word' | 'concept';
export type CardFilter = {
  kind: CardKind | 'all';
  status: 'all' | 'new' | 'due';
  topic: string;
  query: string;
};

export interface Review {
  interval: number;
  due: number;
  successes: number;
}

export interface Flashcard {
  id: string;
  level: FlashcardLevel;
  kind: CardKind;
  topic: string;
  title: string;
  prompt: BilingualText;
  hindi?: string;
  latinApprox?: string;
  cyrillicApprox?: string;
  english: string;
  russian: string;
  answer: BilingualText[];
  examples: { hi: string; latinApprox: string; cyrillicApprox: string; en: string; ru: string }[];
  origin: string;
}

export const isFlashcardLevel = (level: string): level is FlashcardLevel =>
  level === 'A1' || level === 'A2';

const cards: Flashcard[] = [];

for (const word of allWords) {
  cards.push({
    id: `fc:word:${word.id}`,
    level: word.level,
    kind: 'word',
    topic: word.topic,
    title: word.hi,
    prompt: { en: word.en, ru: word.ru },
    hindi: word.hi,
    latinApprox: word.latinApprox,
    cyrillicApprox: word.cyrillicApprox,
    english: word.en,
    russian: word.ru,
    answer: [
      { en: word.en, ru: word.ru },
      ...(word.note ? [{ en: word.note, ru: word.note }] : []),
    ],
    examples: word.example
      ? [
          {
            hi: word.example,
            latinApprox: word.exampleLatin,
            cyrillicApprox: word.exampleCyrillic,
            en: word.translationEn,
            ru: word.translationRu,
          },
        ]
      : [],
    origin: word.lessonTitle.en,
  });
}

for (const level of flashcardLevels) {
  const units = course.filter((u) => u.level === level);
  for (const unit of units) {
    cards.push({
      id: `fc:${level}:unit:${unit.id}`,
      level,
      kind: 'concept',
      topic: unit.title.en,
      title: unit.title.en,
      prompt: {
        en: `Explain the pattern from "${unit.title.en}" and recall a Hindi example.`,
        ru: `Объясните правило темы «${unit.title.ru}» и приведите пример на хинди.`,
      },
      english: unit.title.en,
      russian: unit.title.ru,
      answer: unit.notes,
      examples: unit.examples.map((ex) => ({
        hi: ex.hi,
        latinApprox: ex.latinApprox,
        cyrillicApprox: ex.cyrillicApprox,
        en: ex.en,
        ru: ex.ru,
      })),
      origin: 'Course unit',
    });
  }

  const ruleIds = new Set(units.flatMap((u) => u.grammarNodeIds));
  for (const id of ruleIds) {
    const node = grammarNodes.find((n) => n.id === id);
    if (!node) continue;
    const childExamples = grammarNodes.filter((n) => n.parentId === id && n.example);
    cards.push({
      id: `fc:${level}:grammar:${id}`,
      level,
      kind: 'concept',
      topic: node.title.en,
      title: node.title.en,
      prompt: node.title,
      english: node.title.en,
      russian: node.title.ru,
      answer: [node.summary],
      examples: childExamples
        .filter((ex) => ex.example)
        .map((ex) => ex.example!),
      origin: 'Grammar atlas',
    });
  }
}

export const flashcards: readonly Flashcard[] = cards;
export const flashcardIds = new Set(cards.map((card) => card.id));
export const flashcardById = new Map(cards.map((card) => [card.id, card]));
if (flashcardIds.size !== cards.length) {
  throw new Error('Duplicate flashcard identity');
}

export type CardReviews = Record<string, Review>;

const searchable = (text: string) => text.normalize('NFC').toLowerCase();

export function filterFlashcards(
  level: FlashcardLevel,
  filter: CardFilter,
  reviews: CardReviews,
  now = Date.now(),
): Flashcard[] {
  const terms = searchable(filter.query).trim().split(/\s+/).filter(Boolean);
  return cards.filter(
    (card) =>
      card.level === level &&
      (filter.kind === 'all' || card.kind === filter.kind) &&
      (filter.topic === 'all' || card.topic === filter.topic) &&
      (filter.status === 'all' ||
        (filter.status === 'new'
          ? !reviews[card.id]
          : Boolean(reviews[card.id]) && reviews[card.id].due <= now)) &&
      terms.every((term) =>
        searchable(
          [
            card.title,
            card.hindi ?? '',
            card.latinApprox ?? '',
            card.cyrillicApprox ?? '',
            card.prompt.en,
            card.prompt.ru,
            card.topic,
          ].join(' '),
        ).includes(term),
      ),
  );
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function buildFlashcardQueue(
  available: Flashcard[],
  reviews: CardReviews,
  limit: number,
  now = Date.now(),
  random = Math.random,
): string[] {
  const due = available.filter((card) => reviews[card.id]?.due <= now);
  const unseen = available.filter((card) => !reviews[card.id]);
  const later = available.filter((card) => reviews[card.id]?.due > now);
  return [...shuffle(due, random), ...shuffle(unseen, random), ...shuffle(later, random)]
    .slice(0, limit)
    .map((card) => card.id);
}

export interface CardSession {
  queue: string[];
  index: number;
  repeated: string[];
  results: Record<string, boolean>;
}

export function startCardSession(queue: string[]): CardSession {
  return { queue: [...new Set(queue)], index: 0, repeated: [], results: {} };
}

export function rateCardSession(session: CardSession, remembered: boolean): CardSession {
  const id = session.queue[session.index];
  if (!id) return session;
  const queue = [...session.queue];
  const repeated = [...session.repeated];
  if (!remembered && !repeated.includes(id)) {
    queue.splice(Math.min(session.index + 4, queue.length), 0, id);
    repeated.push(id);
  }
  return {
    queue,
    index: session.index + 1,
    repeated,
    results: { ...session.results, [id]: remembered },
  };
}
