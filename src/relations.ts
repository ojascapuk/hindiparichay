import cbJson from './generated/connectionsAndBridges.json' with { type: 'json' };
import type { BilingualText } from './text.js';

export type RelationKind = 'root' | 'word' | 'ending' | 'rule';

export interface RelationNode {
  id: string;
  label: string;
  hi: string;
  en: string;
  ru: string;
  kind: RelationKind;
  x: number;
  y: number;
}

export interface RelationEdge {
  from: string;
  to: string;
  label: BilingualText;
  explanation: BilingualText;
}

export interface LanguageGraph {
  id: string;
  level: 'A1' | 'A2' | 'cross-level';
  unitId: string;
  title: { hi: string; en: string; ru: string };
  summary: BilingualText;
  nodes: RelationNode[];
  edges: RelationEdge[];
}

export interface ForgeTarget {
  id: string;
  xp: number;
  targetHi: string;
  latinApprox: string;
  cyrillicApprox: string;
  en: string;
  ru: string;
  componentTiles: string[];
  distractorTiles: string[];
  explanation: BilingualText;
}

export interface BridgeCard {
  id: string;
  category: 'pie-cognate' | 'cultural-areal-loanword' | 'false-friend';
  hi: string;
  latinApprox: string;
  cyrillicApprox: string;
  ru: string;
  en: string;
  note: BilingualText;
}

export interface MorphologyPuzzle {
  id: string;
  prompt: BilingualText;
  options: { hi?: string; en?: string; ru?: string }[];
  correctIndex: number;
  explanation: BilingualText;
}

export const enrichmentDisclaimer: BilingualText = cbJson.disclaimer;
export const forgeTargets: readonly ForgeTarget[] = cbJson.forgeTargets as ForgeTarget[];
export const bridgeCards: readonly BridgeCard[] = cbJson.bridgeCards as BridgeCard[];

const graphMeta: Record<string, { level: 'A1' | 'A2' | 'cross-level'; unitId: string }> = {
  'connection:causative-triads': { level: 'A2', unitId: 'lesson:a2-05-hotel-stay' },
  'connection:oblique-postpositions': { level: 'A1', unitId: 'lesson:a1-03-city-directions' },
  'connection:agreement-chain': { level: 'A1', unitId: 'lesson:a1-05-home-and-family' },
  'connection:derivational-roots': { level: 'A2', unitId: 'lesson:a2-06-conversation-repair' },
};

function inferKind(nodeId: string, hi: string): RelationKind {
  if (nodeId.includes('root')) return 'root';
  if (hi.includes('+') || nodeId.includes('msg') || nodeId.includes('mpl') || nodeId.includes('fsg')) return 'rule';
  if (nodeId.includes('men') || nodeId.includes('ko')) return 'ending';
  return 'word';
}

function layoutPositions(count: number): { x: number; y: number }[] {
  const presets: Record<number, { x: number; y: number }[]> = {
    3: [
      { x: 220, y: 370 },
      { x: 650, y: 170 },
      { x: 1080, y: 510 },
    ],
    6: [
      { x: 210, y: 180 },
      { x: 650, y: 180 },
      { x: 1090, y: 180 },
      { x: 210, y: 540 },
      { x: 650, y: 540 },
      { x: 1090, y: 540 },
    ],
    7: [
      { x: 210, y: 180 },
      { x: 650, y: 110 },
      { x: 1090, y: 180 },
      { x: 210, y: 540 },
      { x: 650, y: 390 },
      { x: 1090, y: 470 },
      { x: 650, y: 630 },
    ],
  };
  if (presets[count]) return presets[count];
  return Array.from({ length: count }, (_, idx) => ({
    x: 220 + ((idx % 3) * 430),
    y: 190 + Math.floor(idx / 3) * 320,
  }));
}

export const languageGraphs: LanguageGraph[] = cbJson.connections.map((conn) => {
  const meta = graphMeta[conn.id] ?? { level: 'cross-level', unitId: 'lesson:a1-01-first-connections' };
  const coords = layoutPositions(conn.nodes.length);
  return {
    id: conn.id,
    level: meta.level,
    unitId: meta.unitId,
    title: conn.title,
    summary: conn.summary,
    nodes: conn.nodes.map((node, index) => ({
      id: node.id,
      label: node.hi,
      hi: node.hi,
      en: node.en,
      ru: node.ru,
      kind: inferKind(node.id, node.hi),
      x: coords[index].x,
      y: coords[index].y,
    })),
    edges: conn.edges.map((e) => ({
      from: e.from,
      to: e.to,
      label: e.label,
      explanation: e.explanation,
    })),
  };
});

export function relationGeometry(graph: LanguageGraph, edge: RelationEdge) {
  const from = graph.nodes.find((node) => node.id === edge.from);
  const to = graph.nodes.find((node) => node.id === edge.to);
  if (!from || !to) throw new Error(`Unknown endpoint in graph ${graph.id}: ${edge.from} -> ${edge.to}`);
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const distance = Math.min(125 / Math.max(Math.abs(dx), 0.001), 46 / Math.max(Math.abs(dy), 0.001));
  const x1 = from.x + dx * distance;
  const y1 = from.y + dy * distance;
  const x2 = to.x - dx * (distance + 8);
  const y2 = to.y - dy * (distance + 8);
  return { x1, y1, x2, y2, labelX: (x1 + x2) / 2, labelY: (y1 + y2) / 2 };
}

export const affixes = [
  {
    part: '-आ / -ए / -ई',
    type: 'Gender and number agreement',
    meaning: 'Marks masculine singular, masculine plural or oblique, and feminine adjectives/nouns.',
    example: 'बड़ा कमरा · बड़े कमरे · बड़ी किताब',
    caution: 'Invariants such as साफ़ and गरम and unmarked nouns like पिता do not change to -ए.',
  },
  {
    part: '-ओं',
    type: 'Oblique plural suffix',
    meaning: 'Marks all plural nouns immediately before any postposition.',
    example: 'किताबों में · दोस्तों के साथ · कमरों का',
    caution: 'Never use -ओं without a following postposition.',
  },
  {
    part: '-एँ / -इयाँ',
    type: 'Feminine direct plural',
    meaning: 'Consonant-ending feminine nouns add -एँ; -ई feminine nouns shorten to -इयाँ.',
    example: 'किताबें · दुकानें · रोटियाँ · बेटियाँ',
    caution: 'Remember पानी and दही are masculine, not feminine.',
  },
  {
    part: '-ता / -ती / -ते',
    type: 'Imperfective habitual participle',
    meaning: 'Combines with होना to express everyday habits and general facts.',
    example: 'मैं पढ़ता हूँ · वह चाय पीती है · हम खाते हैं',
    caution: 'Do not use -ता/-ती/-ते for actions in progress right now; use रहा/रही/रहे.',
  },
  {
    part: '-आ- / -वा-',
    type: 'Causative verb stems',
    meaning: 'Turns a basic verb into direct causative (-आ-) or indirect causative (-वा-).',
    example: 'करना -> कराना -> करवाना; पढ़ना -> पढ़ाना -> पढ़वाना',
    caution: 'Learn each derived verb as a real dictionary word rather than applying -वा- to every stem.',
  },
  {
    part: '-आई',
    type: 'Abstract feminine noun suffix',
    meaning: 'Derives an activity or quality noun from verb or adjective roots.',
    example: 'पढ़ाई (studies) · लिखाई (writing) · मिठाई (sweet)',
    caution: 'Derived nouns in -आई are almost always feminine (मेरी पढ़ाई).',
  },
] as const;

export const morphologyQuestions: readonly MorphologyPuzzle[] = [
  {
    id: 'morph:01-oblique-room',
    prompt: {
      en: 'Which form correctly combines कमरा (room) with में (in)?',
      ru: 'Какая форма правильно соединяет कमरा (комната) и में (в)?',
    },
    options: [{ hi: 'कमरे में' }, { hi: 'कमरा में' }, { hi: 'कमरों एक में' }, { hi: 'कमरी में' }],
    correctIndex: 0,
    explanation: {
      en: 'Marked masculine nouns in -आ change to -ए before a postposition: कमरा + में -> कमरे में.',
      ru: 'Существительные мужского рода на -आ перед послелогом переходят в -ए: कमरा + में -> कमरे में.',
    },
  },
  {
    id: 'morph:02-plural-oblique-books',
    prompt: {
      en: 'Turn किताबें (books) into its oblique plural form before पर (on):',
      ru: 'Поставьте किताबें (книги) в косвенный падеж множественного числа перед पर:',
    },
    options: [{ hi: 'किताबों पर' }, { hi: 'किताबें पर' }, { hi: 'किताबे पर' }, { hi: 'किताबियाँ पर' }],
    correctIndex: 0,
    explanation: {
      en: 'All plural nouns take -ओं before a postposition: किताबों पर.',
      ru: 'Все существительные множественного числа перед послелогом принимают -ओं: किताबों पर.',
    },
  },
  {
    id: 'morph:03-causative-teach',
    prompt: {
      en: 'From पढ़ना (to study or read), which stem means “to teach” (direct causative)?',
      ru: 'Какой глагол от पढ़ना (учиться/читать) означает «преподавать / обучать»?',
    },
    options: [{ hi: 'पढ़ाना' }, { hi: 'पढ़ाई' }, { hi: 'पढ़वाना' }, { hi: 'पढ़ता' }],
    correctIndex: 0,
    explanation: {
      en: 'पढ़- + -आ- produces पढ़ाना (to teach); पढ़वाना means arranging for someone else to teach.',
      ru: 'Суффикс -आ- даёт पढ़ाना (обучать), а -वा- в पढ़वाना передаёт действие через третье лицо.',
    },
  },
  {
    id: 'morph:04-abstract-studies',
    prompt: {
      en: 'Which feminine noun derived from पढ़- means “studies”?',
      ru: 'Какое существительное женского рода от корня पढ़- означает «учёба»?',
    },
    options: [{ hi: 'पढ़ाई' }, { hi: 'पढ़ना' }, { hi: 'पढ़ी' }, { hi: 'पढ़ाया' }],
    correctIndex: 0,
    explanation: {
      en: 'Root पढ़- + abstract suffix -आई forms पढ़ाई (studies).',
      ru: 'Корень पढ़- + суффикс -आई образует पढ़ाई (учёба).',
    },
  },
  {
    id: 'morph:05-feminine-plural-roti',
    prompt: {
      en: 'What is the direct plural of रोटी (flatbread, f.)?',
      ru: 'Какова прямая форма множественного числа от रोटी (лепёшка, ж. р.)?',
    },
    options: [{ hi: 'रोटियाँ' }, { hi: 'रोटीएँ' }, { hi: 'रोटे' }, { hi: 'रोटियों' }],
    correctIndex: 0,
    explanation: {
      en: 'Feminine nouns ending in -ई shorten to -इयाँ in the direct plural: रोटी -> रोटियाँ.',
      ru: 'Слова женского рода на -ई в прямом множественном числе дают -इयाँ: रोटी -> रोटियाँ.',
    },
  },
  {
    id: 'morph:06-unmarked-pita',
    prompt: {
      en: 'How does unmarked masculine पिता (father) behave before के पास?',
      ru: 'Как ведёт себя немаркированное слово мужского рода पिता (отец) перед के पास?',
    },
    options: [{ hi: 'पिता के पास' }, { hi: 'पिते के पास' }, { hi: 'पितों के पास' }, { hi: 'पित के पास' }],
    correctIndex: 0,
    explanation: {
      en: 'पिता is an unmarked masculine noun, so it stays पिता in oblique singular.',
      ru: 'पिता — немаркированное существительное, поэтому в косвенном ед. ч. оно остаётся पिता.',
    },
  },
  {
    id: 'morph:07-ergative-pronoun',
    prompt: {
      en: 'How do वह and ने combine in perfective transitive clauses?',
      ru: 'Как соединяются वह и ने в прошедшем времени переходного глагола?',
    },
    options: [{ hi: 'उसने' }, { hi: 'वहने' }, { hi: 'उसे' }, { hi: 'उसको' }],
    correctIndex: 0,
    explanation: {
      en: 'Demonstrative वह shifts to oblique singular उस before ने: उसने.',
      ru: 'Местоимение वह перед ने переходит в косвенную форму उस: उसने.',
    },
  },
  {
    id: 'morph:08-possessive-chain',
    prompt: {
      en: 'Which possessive connects रोहन and feminine किताब (book)?',
      ru: 'Какой притяжательный послелог соединяет रोहन и слово женского рода किताब (книга)?',
    },
    options: [{ hi: 'रोहन की किताब' }, { hi: 'रोहन का किताब' }, { hi: 'रोहन के किताब' }, { hi: 'रोहन को किताब' }],
    correctIndex: 0,
    explanation: {
      en: 'का / के / की agrees with the possessed noun: feminine किताब selects की.',
      ru: 'का / के / की согласуется с обладаемым словом: किताब женского рода требует की.',
    },
  },
  {
    id: 'morph:09-masculine-water',
    prompt: {
      en: 'Select the grammatically accurate phrase for “cold water”:',
      ru: 'Выберите грамматически правильное словосочетание «холодная вода»:',
    },
    options: [{ hi: 'ठंडा पानी' }, { hi: 'ठंडी पानी' }, { hi: 'ठंडे पानी' }, { hi: 'ठंडियाँ पानी' }],
    correctIndex: 0,
    explanation: {
      en: 'पानी (water) is masculine despite ending in -ई, so the adjective stays ठंडा.',
      ru: 'पानी (вода) — мужского рода вопреки окончанию -ई, поэтому ठंडा.',
    },
  },
  {
    id: 'morph:10-polite-imperative-do',
    prompt: {
      en: 'Which is the standard irregular polite imperative of करना (to do)?',
      ru: 'Какая форма является вежливым императивом от करना (делать)?',
    },
    options: [{ hi: 'कीजिए' }, { hi: 'करनाए' }, { hi: 'करोए' }, { hi: 'कियाए' }],
    correctIndex: 0,
    explanation: {
      en: 'करना forms polite imperative कीजिए (or करिए), matching देना -> दीजिए and लेना -> लीजिए.',
      ru: 'От करना образуется вежливый императив कीजिए (или करिए), как देना -> दीजिए и लेना -> लीजिए.',
    },
  },
];
