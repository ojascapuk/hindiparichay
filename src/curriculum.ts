import { allWords, course, lessons, type CourseUnit, type Lesson, type Word } from './data.js';
import type { CefrLevel } from './levels.js';

export type ModuleStatus = 'available' | 'developing' | 'planned';

export interface LevelModule {
  level: CefrLevel;
  status: ModuleStatus;
  title: string;
  goal: string;
  units: CourseUnit[];
  linkedLessons: Lesson[];
  conversations: Lesson[];
  vocabulary: Word[];
  reviewWords: Word[];
}

export const curriculum: readonly LevelModule[] = [
  {
    level: 'A1',
    status: 'available',
    title: 'Complete A1 foundations (12 units)',
    goal: 'Master Devanagari contrasts, greetings, cafés, directions, shopping, family, clock routines, numbers 0 to 100, weekdays, colours, clothes, meals, study, and weather across 12 foundation units.',
    units: course.filter((u) => u.level === 'A1'),
    linkedLessons: lessons.filter((l) => l.level === 'A1'),
    conversations: lessons.filter((l) => l.level === 'A1'),
    vocabulary: allWords.filter((w) => w.level === 'A1'),
    reviewWords: allWords.filter((w) => w.level === 'A1'),
  },
  {
    level: 'A2',
    status: 'available',
    title: 'Complete A2 independence (14 units)',
    goal: 'Handle train travel, health experiencers, weekend stories with ने, invitations, hotel stays, repair, comparisons, modals, past aspect, errands, conditionals, festivals, extended kinship, diglossia registers, presumptive होना, and numbers 1 to 100 across 14 foundation units.',
    units: course.filter((u) => u.level === 'A2'),
    linkedLessons: lessons.filter((l) => l.level === 'A2'),
    conversations: lessons.filter((l) => l.level === 'A2'),
    vocabulary: allWords.filter((w) => w.level === 'A2'),
    reviewWords: allWords.filter((w) => w.level === 'A2'),
  },
  {
    level: 'B1',
    status: 'planned',
    title: 'Focused lessons (independent user)',
    goal: 'Connected narratives, explanations, relative-correlative clauses, and workplace or travel problem solving.',
    units: [],
    linkedLessons: [],
    conversations: [],
    vocabulary: [],
    reviewWords: [],
  },
  {
    level: 'B2',
    status: 'planned',
    title: 'Focused lessons (upper intermediate)',
    goal: 'Sustained discussion, nuanced aspect and modality, and formal vs conversational register shifts.',
    units: [],
    linkedLessons: [],
    conversations: [],
    vocabulary: [],
    reviewWords: [],
  },
  {
    level: 'C1',
    status: 'planned',
    title: 'Focused lessons (advanced expression)',
    goal: 'Implicit meaning, structured argument, and Sanskritized tatsama vs Perso-Arabic stylistic control.',
    units: [],
    linkedLessons: [],
    conversations: [],
    vocabulary: [],
    reviewWords: [],
  },
  {
    level: 'C2',
    status: 'planned',
    title: 'Focused lessons (mastery and synthesis)',
    goal: 'Subtle idiom, reformulation, and precise adaptation across spoken and written Modern Standard Hindi.',
    units: [],
    linkedLessons: [],
    conversations: [],
    vocabulary: [],
    reviewWords: [],
  },
];

export function moduleFor(level: CefrLevel): LevelModule {
  return curriculum.find((m) => m.level === level) ?? curriculum[0];
}
