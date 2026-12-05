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
    title: 'First connections and foundations',
    goal: 'Handle everyday greetings, café orders, city directions, local shopping, home and family, and daily clock routines in Hindi.',
    units: course.filter((u) => u.level === 'A1'),
    linkedLessons: lessons.filter((l) => l.level === 'A1'),
    conversations: lessons.filter((l) => l.level === 'A1'),
    vocabulary: allWords.filter((w) => w.level === 'A1'),
    reviewWords: allWords.filter((w) => w.level === 'A1'),
  },
  {
    level: 'A2',
    status: 'available',
    title: 'Everyday independence',
    goal: 'Handle train travel, health symptoms, weekend past stories with ने, invitations and plans, hotel stays, and conversation repair.',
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
