import linkedLessonsJson from './generated/linkedLessons.json' with { type: 'json' };
import levelVocabularyJson from './generated/levelVocabulary.json' with { type: 'json' };
import referenceTablesJson from './generated/referenceTables.json' with { type: 'json' };
import type { CefrLevel } from './levels.js';
import type { BilingualText } from './text.js';

export type WordClass =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'pronoun'
  | 'postposition'
  | 'numeral'
  | 'expression'
  | 'conjunction';

export const posLabels: Record<WordClass, string> = {
  noun: 'Noun',
  verb: 'Verb',
  adjective: 'Adjective',
  adverb: 'Adverb',
  pronoun: 'Pronoun',
  postposition: 'Postposition',
  numeral: 'Numeral',
  expression: 'Expression',
  conjunction: 'Conjunction',
};

export interface RawVocabularyEntry {
  id: string;
  level: 'A1' | 'A2';
  topic: string;
  wordClass: WordClass;
  devanagari: string;
  latinApprox: string;
  cyrillicApprox: string;
  en: string;
  ru: string;
  gender: string | null;
  inflection: {
    obliqueSingular: string;
    pluralDirect: string;
    pluralOblique: string;
  } | null;
  stratum: string;
  phonologyTags: string[];
  example: {
    hi: string;
    latinApprox: string;
    cyrillicApprox: string;
    en: string;
    ru: string;
  };
  lessonIds: string[];
}

export interface Word {
  id: string;
  level: 'A1' | 'A2';
  topic: string;
  pos: WordClass;
  hi: string;
  latinApprox: string;
  cyrillicApprox: string;
  en: string;
  ru: string;
  gender: string | null;
  inflection: RawVocabularyEntry['inflection'];
  stratum: string;
  phonologyTags: string[];
  example: string;
  exampleLatin: string;
  exampleCyrillic: string;
  translationEn: string;
  translationRu: string;
  lessonId: string;
  lessonTitle: BilingualText;
  note: string;
}

export interface CheckOption {
  hi?: string;
  en?: string;
  ru?: string;
}

export interface RawCheck {
  id: string;
  xp: number;
  prompt: BilingualText;
  options: CheckOption[];
  correctIndex: number;
  explanation: BilingualText;
}

export interface RawLesson {
  id: string;
  level: 'A1' | 'A2';
  weekNumber: number;
  courseStatus: string;
  title: { hi: string; en: string; ru: string };
  outcome: BilingualText;
  prerequisiteIds: string[];
  grammarNodeIds: string[];
  vocabularyIds: string[];
  grammarFocus: {
    title: BilingualText;
    explanation: BilingualText;
    pattern: { hi: string; en: string; ru: string };
    contrastBridges: BilingualText;
  };
  dialogue: {
    id: string;
    setting: BilingualText;
    turns: {
      speaker: string;
      role: 'learner' | 'partner';
      hi: string;
      latinApprox: string;
      cyrillicApprox: string;
      en: string;
      ru: string;
      grammarCallout?: BilingualText;
    }[];
  };
  examples: {
    id: string;
    hi: string;
    latinApprox: string;
    cyrillicApprox: string;
    en: string;
    ru: string;
    note: BilingualText;
    wordIds: string[];
  }[];
  checks: RawCheck[];
  reading: {
    id: string;
    title: BilingualText;
    hi: string;
    latinApprox: string;
    cyrillicApprox: string;
    en: string;
    ru: string;
    checks: RawCheck[];
  };
  listening: {
    id: string;
    ttsMode: string;
    ttsLocale: string;
    transcriptHiddenByDefault: boolean;
    ttsDisclaimer: BilingualText;
    hi: string;
    latinApprox: string;
    cyrillicApprox: string;
    en: string;
    ru: string;
    check: RawCheck;
  };
  writingPrompt: {
    id: string;
    prompt: BilingualText;
    modelResponse: {
      hi: string;
      latinApprox: string;
      cyrillicApprox: string;
      en: string;
      ru: string;
    };
    selfReviewCriteria: BilingualText[];
  };
  speakingPrompt: {
    id: string;
    prompt: BilingualText;
    modelResponse: {
      hi: string;
      latinApprox: string;
      cyrillicApprox: string;
      en: string;
      ru: string;
    };
    selfReviewCriteria: BilingualText[];
  };
}

export interface Lesson {
  id: string;
  weekNumber: number;
  level: CefrLevel;
  icon: string;
  color: string;
  title: BilingualText;
  hindi: string;
  goal: BilingualText;
  grammar: BilingualText;
  bridge: BilingualText;
  challenge: BilingualText;
  dialogue: RawLesson['dialogue']['turns'];
  setting: BilingualText;
  words: Word[];
  raw: RawLesson;
}

export interface CourseUnit {
  id: string;
  level: 'A1' | 'A2';
  weekNumber: number;
  strand: string;
  title: BilingualText;
  hindiTitle: string;
  goal: BilingualText;
  notes: BilingualText[];
  contrastBridge: BilingualText;
  examples: RawLesson['examples'];
  checks: RawCheck[];
  reading: RawLesson['reading'];
  listening: RawLesson['listening'];
  writingPrompt: RawLesson['writingPrompt'];
  speakingPrompt: RawLesson['speakingPrompt'];
  grammarNodeIds: string[];
  prerequisiteIds: string[];
  lessonId: string;
}

export const routine = [
  {
    title: 'Reconnect',
    minutes: 5,
    description: 'Retrieve due words aloud before revealing Devanagari or translations.',
    detail: 'Recall from English or Russian into Hindi first so active retrieval strengthens memory.',
  },
  {
    title: 'Notice the pattern',
    minutes: 8,
    description: 'Study 3 to 5 expressions in context and observe one Hindi grammar contrast.',
    detail: 'Watch gender agreement, postpositions, oblique shifts, and aspiration.',
  },
  {
    title: 'Speak it into life',
    minutes: 12,
    description: 'Listen, shadow, hide translations, play both dialogue roles, and vary one detail.',
    detail: 'Use role-play mode to speak your lines before checking Devanagari.',
  },
  {
    title: 'Make it yours',
    minutes: 5,
    description: 'Record or say a short personal response on your own device.',
    detail: 'Adapt today’s pattern to your own routine, city, or plans.',
  },
] as const;

const rawLessons: RawLesson[] = [
  ...(linkedLessonsJson.levels.A1 as RawLesson[]),
  ...(linkedLessonsJson.levels.A2 as RawLesson[]),
];

const rawVocab: RawVocabularyEntry[] = [
  ...(levelVocabularyJson.levels.A1 as RawVocabularyEntry[]),
  ...(levelVocabularyJson.levels.A2 as RawVocabularyEntry[]),
];

export const homographGroups: Record<string, string[]> = levelVocabularyJson.homographGroups;

const lessonMetaByWeek: Record<number, { icon: string; color: string; strand: string }> = {
  1: { icon: 'hello', color: 'green', strand: 'Foundations' },
  2: { icon: 'cafe', color: 'orange', strand: 'Communication' },
  3: { icon: 'city', color: 'blue', strand: 'Nouns and postpositions' },
  4: { icon: 'shop', color: 'purple', strand: 'Nouns and postpositions' },
  5: { icon: 'home', color: 'rose', strand: 'Nouns and postpositions' },
  6: { icon: 'time', color: 'green', strand: 'Verbs and aspect' },
  7: { icon: 'repair', color: 'blue', strand: 'Script and phonology' },
  8: { icon: 'time', color: 'orange', strand: 'Numbers and calendar' },
  9: { icon: 'shop', color: 'purple', strand: 'Modifiers and agreement' },
  10: { icon: 'cafe', color: 'rose', strand: 'Communication' },
  11: { icon: 'story', color: 'green', strand: 'Work and languages' },
  12: { icon: 'plans', color: 'blue', strand: 'Daily life and particles' },
  13: { icon: 'travel', color: 'blue', strand: 'Verbs and aspect' },
  14: { icon: 'health', color: 'rose', strand: 'Communication' },
  15: { icon: 'story', color: 'purple', strand: 'Verbs and aspect' },
  16: { icon: 'plans', color: 'orange', strand: 'Verbs and aspect' },
  17: { icon: 'stay', color: 'green', strand: 'Communication' },
  18: { icon: 'repair', color: 'blue', strand: 'Communication' },
  19: { icon: 'shop', color: 'orange', strand: 'Modifiers and comparison' },
  20: { icon: 'travel', color: 'green', strand: 'Modals and aspect' },
  21: { icon: 'story', color: 'purple', strand: 'Narrative and aspect' },
  22: { icon: 'city', color: 'blue', strand: 'Verbs and postpositions' },
  23: { icon: 'plans', color: 'rose', strand: 'Syntax and clauses' },
  24: { icon: 'hello', color: 'green', strand: 'Culture and causatives' },
  25: { icon: 'home', color: 'purple', strand: 'Kinship and sequencing' },
  26: { icon: 'repair', color: 'orange', strand: 'Registers and precision' },
};

const rawLessonById = new Map(rawLessons.map((l) => [l.id, l]));

function formatWordNote(entry: RawVocabularyEntry): string {
  const parts: string[] = [];
  if (entry.gender) parts.push(entry.gender);
  if (entry.inflection) {
    parts.push(`obl. ${entry.inflection.obliqueSingular} · pl. ${entry.inflection.pluralDirect}`);
  }
  if (entry.phonologyTags.length) parts.push(entry.phonologyTags.join(', '));
  if (homographGroups[entry.devanagari]) {
    parts.push('distinct homograph sense');
  }
  return parts.join(' · ');
}

export const lexicon: Word[] = rawVocab.map((entry) => {
  const primaryLesson = rawLessonById.get(entry.lessonIds[0]);
  return {
    id: entry.id,
    level: entry.level,
    topic: entry.topic,
    pos: entry.wordClass,
    hi: entry.devanagari,
    latinApprox: entry.latinApprox,
    cyrillicApprox: entry.cyrillicApprox,
    en: entry.en,
    ru: entry.ru,
    gender: entry.gender,
    inflection: entry.inflection,
    stratum: entry.stratum,
    phonologyTags: entry.phonologyTags,
    example: entry.example.hi,
    exampleLatin: entry.example.latinApprox,
    exampleCyrillic: entry.example.cyrillicApprox,
    translationEn: entry.example.en,
    translationRu: entry.example.ru,
    lessonId: primaryLesson ? primaryLesson.id : 'dictionary',
    lessonTitle: primaryLesson
      ? { en: primaryLesson.title.en, ru: primaryLesson.title.ru }
      : { en: 'Dictionary', ru: 'Словарь' },
    note: formatWordNote(entry),
  };
});

export const wordById = new Map(lexicon.map((w) => [w.id, w]));

export const allWords: Word[] = lexicon;

export const lessons: Lesson[] = rawLessons.map((raw) => {
  const meta = lessonMetaByWeek[raw.weekNumber] ?? { icon: 'hello', color: 'green', strand: 'Foundations' };
  const words = raw.vocabularyIds
    .map((id) => wordById.get(id))
    .filter((item): item is Word => Boolean(item));
  return {
    id: raw.id,
    weekNumber: raw.weekNumber,
    level: raw.level,
    icon: meta.icon,
    color: meta.color,
    title: { en: raw.title.en, ru: raw.title.ru },
    hindi: raw.title.hi,
    goal: raw.outcome,
    grammar: raw.grammarFocus.explanation,
    bridge: raw.grammarFocus.contrastBridges,
    challenge: raw.speakingPrompt.prompt,
    dialogue: raw.dialogue.turns,
    setting: raw.dialogue.setting,
    words,
    raw,
  };
});

export const course: CourseUnit[] = rawLessons.map((raw) => {
  const meta = lessonMetaByWeek[raw.weekNumber] ?? { icon: 'hello', color: 'green', strand: 'Foundations' };
  return {
    id: raw.id,
    level: raw.level,
    weekNumber: raw.weekNumber,
    strand: meta.strand,
    title: { en: raw.title.en, ru: raw.title.ru },
    hindiTitle: raw.title.hi,
    goal: raw.outcome,
    notes: [raw.grammarFocus.title, raw.grammarFocus.explanation],
    contrastBridge: raw.grammarFocus.contrastBridges,
    examples: raw.examples,
    checks: raw.checks,
    reading: raw.reading,
    listening: raw.listening,
    writingPrompt: raw.writingPrompt,
    speakingPrompt: raw.speakingPrompt,
    grammarNodeIds: raw.grammarNodeIds,
    prerequisiteIds: raw.prerequisiteIds,
    lessonId: raw.id,
  };
});

export interface ReferenceTable {
  id: string;
  level: 'A1' | 'A2';
  title: { hi: string; en: string; ru: string };
  summary: BilingualText;
  sections: {
    id: string;
    heading: BilingualText;
    columns: BilingualText[];
    rows: string[][];
  }[];
}

export const referenceTables: ReferenceTable[] = referenceTablesJson.tables as ReferenceTable[];
export const rawAllChecks: RawCheck[] = rawLessons.flatMap((l) => [
  ...l.checks,
  ...l.reading.checks,
  l.listening.check,
]);
