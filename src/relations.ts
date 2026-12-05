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
  'connection:causative-triads': { level: 'A2', unitId: 'lesson:a2-12-festivals-causatives-and-messages' },
  'connection:oblique-postpositions': { level: 'A1', unitId: 'lesson:a1-03-city-directions' },
  'connection:agreement-chain': { level: 'A1', unitId: 'lesson:a1-09-people-colours-and-clothes' },
  'connection:derivational-roots': { level: 'A2', unitId: 'lesson:a2-06-conversation-repair' },
  'connection:modal-constructions': { level: 'A2', unitId: 'lesson:a2-08-ability-permission-and-completion' },
  'connection:pronoun-oblique-map': { level: 'A2', unitId: 'lesson:a2-10-conjunct-verbs-and-daily-errands' },
  'connection:three-way-possession': { level: 'A2', unitId: 'lesson:a2-13-extended-family-and-kinship' },
  'connection:register-spectrum': { level: 'A2', unitId: 'lesson:a2-14-registers-presumptive-and-numbers' },
};

function inferKind(nodeId: string, hi: string): RelationKind {
  if (nodeId.includes('root')) return 'root';
  if (hi.includes('+') || nodeId.includes('msg') || nodeId.includes('mpl') || nodeId.includes('fsg') || nodeId.includes('frame')) return 'rule';
  if (nodeId.includes('men') || nodeId.includes('ko') || nodeId.includes('obl-inf') || nodeId.includes('mujhe') || nodeId.includes('use')) return 'ending';
  return 'word';
}

function layoutPositions(count: number): { x: number; y: number }[] {
  const presets: Record<number, { x: number; y: number }[]> = {
    3: [
      { x: 220, y: 370 },
      { x: 650, y: 170 },
      { x: 1080, y: 510 },
    ],
    5: [
      { x: 220, y: 350 },
      { x: 650, y: 140 },
      { x: 650, y: 350 },
      { x: 650, y: 560 },
      { x: 1080, y: 350 },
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
  {
    part: '-वाला / -वाली / -वाले',
    type: 'Attributive and agentive suffix',
    meaning: 'Marks possession, trade, colour/feature selection, or imminent action after oblique -ने.',
    example: 'चायवाला · लाल रंग वाली कमीज़ · ट्रेन आने वाली है',
    caution: 'Always agree वाला/वाली/वाले with the head noun.',
  },
  {
    part: '-दार / बे-',
    type: 'Perso-Arabic derivation pair',
    meaning: 'Suffix -दार adds possessing/characteristic quality; prefix बे- negates ("without").',
    example: 'दुकानदार · मज़ेदार · ज़िम्मेदार · बेकार',
    caution: 'Do not attach बे- indiscriminately to unrelated native roots.',
  },
  {
    part: '-पन / -ता',
    type: 'Abstract quality or state nouns',
    meaning: 'Tadbhava -पन creates masculine state nouns; tatsama -ता creates feminine abstract nouns.',
    example: 'बचपन (childhood, m.) · सुंदरता (beauty, f.)',
    caution: 'Track gender: -पन nouns are typically masculine, -ता nouns are feminine.',
  },
  {
    part: '-कर / के',
    type: 'Conjunctive participle ("having done")',
    meaning: 'Attached to a bare verb stem to link sequential actions cleanly inside one clause.',
    example: 'मिलकर · सुनकर · जाकर बैठिए · पढ़कर लिखिए',
    caution: 'For करना, use करके (or कर) rather than करकर.',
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
    options: [{ hi: 'किताबें पर' }, { hi: 'किताबों पर' }, { hi: 'किताबे पर' }, { hi: 'किताबियाँ पर' }],
    correctIndex: 1,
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
    options: [{ hi: 'पढ़ी' }, { hi: 'पढ़ना' }, { hi: 'पढ़ाई' }, { hi: 'पढ़ाया' }],
    correctIndex: 2,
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
    options: [{ hi: 'पित के पास' }, { hi: 'पिते के पास' }, { hi: 'पितों के पास' }, { hi: 'पिता के पास' }],
    correctIndex: 3,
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
    options: [{ hi: 'रोहन को किताब' }, { hi: 'रोहन का किताब' }, { hi: 'रोहन के किताब' }, { hi: 'रोहन की किताब' }],
    correctIndex: 3,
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
    options: [{ hi: 'कियाए' }, { hi: 'करनाए' }, { hi: 'करोए' }, { hi: 'कीजिए' }],
    correctIndex: 3,
    explanation: {
      en: 'करना forms polite imperative कीजिए (or करिए), matching देना -> दीजिए and लेना -> लीजिए.',
      ru: 'От करना образуется вежливый императив कीजिए (или करिए), как देना -> दीजिए и लेना -> लीजिए.',
    },
  },
  {
    id: 'morph:11-modal-chukna-no-ne',
    prompt: {
      en: 'Which sentence correctly says “I have already finished reading the book”?',
      ru: 'Какая фраза верно переводит «Я уже закончил читать книгу»?',
    },
    options: [{ hi: 'मैंने किताब पढ़ चुका हूँ।' }, { hi: 'मैं किताब पढ़ चुका हूँ।' }, { hi: 'मुझने किताब पढ़ा चुका।' }, { hi: 'मैं किताब पढ़ना चुका हूँ।' }],
    correctIndex: 1,
    explanation: {
      en: 'Bare stem + चुकना never takes ergative ने, so use direct मैं + पढ़ चुका हूँ.',
      ru: 'Конструкция с चुकना ставится после чистой основы (पढ़) и никогда не берёт ने.',
    },
  },
  {
    id: 'morph:12-inceptive-oblique',
    prompt: {
      en: 'Complete “The children started laughing” using लगना:',
      ru: 'Дополните фразу «Дети начали смеяться» с глаголом लगना:',
    },
    options: [{ hi: 'बच्चे हँसना लगे' }, { hi: 'बच्चों ने हँसे लगे' }, { hi: 'बच्चे हँसने लगे' }, { hi: 'बच्चा हँसी लगी' }],
    correctIndex: 2,
    explanation: {
      en: 'Inceptive लगना requires the oblique infinitive (-ने): हँसने लगे.',
      ru: 'Перед लगना инфинитив всегда ставится в косвенную форму на -ने: हँसने लगे.',
    },
  },
  {
    id: 'morph:13-conjunct-madad-agreement',
    prompt: {
      en: 'Select the right verb form with feminine conjunct noun मदद:',
      ru: 'Выберите верное согласование со словом женского рода मदद (помощь):',
    },
    options: [{ hi: 'अमन ने मेरा मदद किया' }, { hi: 'अमन मेरी मदद गया' }, { hi: 'अमन को मदद की' }, { hi: 'अमन ने मेरी मदद की' }],
    correctIndex: 3,
    explanation: {
      en: 'Because मदद is feminine, both मेरी and the ने-past verb की agree in feminine singular.',
      ru: 'Так как मदद женского рода, выбираются मेरी и की.',
    },
  },
  {
    id: 'morph:14-wala-feminine',
    prompt: {
      en: 'How does वाला modify feminine साड़ी (sari) for “the green-coloured sari”?',
      ru: 'Как वाला согласуется со словом женского рода साड़ी («зелёное сари»)?',
    },
    options: [{ hi: 'हरा रंग वाला साड़ी' }, { hi: 'हरे रंग वाली साड़ी' }, { hi: 'हरी रंग वाले साड़ी' }, { hi: 'हरों रंग वाली साड़ी' }],
    correctIndex: 1,
    explanation: {
      en: 'Feminine साड़ी chooses वाली, while masculine रंग takes oblique हरे before it.',
      ru: 'साड़ी женского рода требует वाली, а रंग перед ним переводит हरा в हरे.',
    },
  },
  {
    id: 'morph:15-reflexive-apna',
    prompt: {
      en: 'Choose “Sita was drinking her own tea”:',
      ru: 'Выберите правильный вариант для «Сита пила свой чай»:',
    },
    options: [{ hi: 'सीता उसकी चाय पीती थी' }, { hi: 'सीता अपना चाय पी रही थी' }, { hi: 'सीता अपनी चाय पी रही थी' }, { hi: 'सीता अपने चाय पी रहा था' }],
    correctIndex: 2,
    explanation: {
      en: 'When subject and possessor match, reflexive अपना turns into अपनी before feminine चाय.',
      ru: 'При совпадении с подлежащим ставится अपना -> अपनी перед женским словом चाय.',
    },
  },
  {
    id: 'morph:16-negation-mat',
    prompt: {
      en: 'Which negative particle belongs inside polite imperatives (“Do not delay”)?',
      ru: 'Какое отрицание нужно в вежливом повелении («Не задерживайтесь»)?',
    },
    options: [{ hi: 'नहीं' }, { hi: 'न' }, { hi: 'कोई' }, { hi: 'मत' }],
    correctIndex: 3,
    explanation: {
      en: 'Use मत strictly inside imperatives: देर मत कीजिए.',
      ru: 'Для запрета в императиве всегда используется मत: देर मत कीजिए.',
    },
  },
  {
    id: 'morph:17-comparative-se',
    prompt: {
      en: 'How does Hindi form “bigger than this room”?',
      ru: 'Как в хинди строится «больше этой комнаты»?',
    },
    options: [{ hi: 'इस कमरे का बड़ा' }, { hi: 'इस कमरे से बड़ा' }, { hi: 'यह कमरे पर बड़ा' }, { hi: 'इस कमरे में बड़ा' }],
    correctIndex: 1,
    explanation: {
      en: 'Postposition से attaches to the oblique standard of comparison: इस कमरे से बड़ा.',
      ru: 'Послелог से при косвенной форме существительного выражает «больше, чем...».',
    },
  },
  {
    id: 'morph:18-oblique-adjective',
    prompt: {
      en: 'Shift “नया शहर” (new city) + में into correct oblique form:',
      ru: 'Поставьте «नया शहर» (новый город) + में в косвенный падеж:',
    },
    options: [{ hi: 'नया शहर में' }, { hi: 'नए शहर में' }, { hi: 'नई शहर में' }, { hi: 'नयों शहर में' }],
    correctIndex: 1,
    explanation: {
      en: 'Even though unmarked masculine शहर does not change, variable adjective नया shifts to oblique नए.',
      ru: 'Хотя शहर не меняется, согласуемое прилагательное नया переходит в नए.',
    },
  },
  {
    id: 'morph:19-weekday-postposition',
    prompt: {
      en: 'How do you say “on Friday” in Hindi?',
      ru: 'Как сказать по-хинди «в пятницу»?',
    },
    options: [{ hi: 'शुक्रवार में' }, { hi: 'शुक्रवार पर' }, { hi: 'शुक्रवार को' }, { hi: 'शुक्रवार ने' }],
    correctIndex: 2,
    explanation: {
      en: 'Days of the week always take को for “on [day]”: शुक्रवार को.',
      ru: 'С днями недели употребляется послелог को: शुक्रवार को.',
    },
  },
  {
    id: 'morph:20-language-ko-aana',
    prompt: {
      en: 'Complete “Rohan knows Hindi and Russian” idiomatically:',
      ru: 'Завершите фразу «Рохан знает хинди и русский»:',
    },
    options: [{ hi: 'रोहन को हिंदी और रूसी आती हैं।' }, { hi: 'रोहन हिंदी और रूसी आता हूँ।' }, { hi: 'रोहन ने हिंदी और रूसी आए।' }, { hi: 'रोहन से हिंदी और रूसी होते हैं।' }],
    correctIndex: 0,
    explanation: {
      en: 'Knowing a language puts the speaker with को and agrees plural feminine आती हैं with two languages.',
      ru: 'Субъект ставится с को, а два языка (ж. р.) согласуются с आती हैं.',
    },
  },
  {
    id: 'morph:21-relative-correlative-place',
    prompt: {
      en: 'Which correlative answers relative जहाँ (“where”) in “जहाँ शांति हो, ___ बैठिए।”?',
      ru: 'Какое слово отвечает союзу जहाँ («где») во фразе «जहाँ शांति हो, ___ बैठिए»?',
    },
    options: [{ hi: 'तब' }, { hi: 'उतना' }, { hi: 'वह' }, { hi: 'वहाँ' }],
    correctIndex: 3,
    explanation: {
      en: 'Relative जहाँ (“where”) always pairs with correlative वहाँ (“there”).',
      ru: 'जहाँ («где») образует пару с वहाँ («там»).',
    },
  },
  {
    id: 'morph:22-real-conditional-pair',
    prompt: {
      en: 'Which particle opens the consequence clause paired with अगर (“if”)?',
      ru: 'Какое слово открывает следствие в паре с अगर («если»)?',
    },
    options: [{ hi: 'क्योंकि' }, { hi: 'लेकिन' }, { hi: 'तो' }, { hi: 'भी' }],
    correctIndex: 2,
    explanation: {
      en: 'अगर ... तो is the standard paired real conditional in Hindi.',
      ru: 'Реальное условие строится парным союзом अगर ... तो («если ... то»).',
    },
  },
  {
    id: 'morph:23-conjunctive-participle',
    prompt: {
      en: 'Which conjunctive participle of देखना means “having seen”?',
      ru: 'Какое деепричастие от देखना означает «увидев»?',
    },
    options: [{ hi: 'देखनाकर' }, { hi: 'देखकर' }, { hi: 'देखाकर' }, { hi: 'देखनेकर' }],
    correctIndex: 1,
    explanation: {
      en: 'Attach -कर directly to the bare verb stem देख- -> देखकर.',
      ru: 'Суффикс -कर присоединяется к чистой основе देख- -> देखकर.',
    },
  },
  {
    id: 'morph:24-bhoolna-intransitive',
    prompt: {
      en: 'Choose the right simple past of भूलना (to forget, treated intransitively):',
      ru: 'Выберите верную форму прошедшего времени от भूलना (без ने):',
    },
    options: [{ hi: 'मैंने अपना छाता भूला।' }, { hi: 'मुझको छाता भूले।' }, { hi: 'मैं अपना छाता भूल गया।' }, { hi: 'मैंने छाते को भूली।' }],
    correctIndex: 2,
    explanation: {
      en: 'In standard Hindi, भूलना patterns like an intransitive verb and does not take ने: मैं भूल गया.',
      ru: 'Глагол भूलना в прошедшем времени обходится без ने: मैं भूल गया.',
    },
  },
  {
    id: 'morph:25-gemination-contrast',
    prompt: {
      en: 'Which minimal pair shows consonant gemination (holding a doubled consonant) changing word meaning?',
      ru: 'В какой паре удвоение согласного меняет лексическое значение слова?',
    },
    options: [
      { hi: 'बचा (survived) · बच्चा (child)' },
      { hi: 'घर (house) · शहर (city)' },
      { hi: 'चाय (tea) · पानी (water)' },
      { hi: 'दिन (day) · रात (night)' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Single च in बचा (“survived”) contrasts with geminated च्च in बच्चा (“child”), just as पता contrasts with पत्ता.',
      ru: 'Одиночный च в बचा противопоставлен удвоенному च्च в बच्चा («ребёнок»).',
    },
  },
  {
    id: 'morph:26-presumptive-office',
    prompt: {
      en: 'How does Hindi say “Sister must be at home right now” using presumptive होना?',
      ru: 'Как на хинди передать предположение «Сестра, должно быть, сейчас дома»?',
    },
    options: [
      { hi: 'बहन अभी घर पर थी।' },
      { hi: 'बहन अभी घर पर होगी।' },
      { hi: 'बहन घर पर मत हो।' },
      { hi: 'बहन ने घर पर हुई।' },
    ],
    correctIndex: 1,
    explanation: {
      en: 'Presumptive future होगी agrees with feminine बहन to signal present likelihood (“must be / is probably”).',
      ru: 'Будущее предположительное होगी с बहन (ж. р.) означает вероятность в настоящем.',
    },
  },
  {
    id: 'morph:27-kar-of-karna',
    prompt: {
      en: 'Complete “Having finished work, we went home” cleanly:',
      ru: 'Завершите фразу «Закончив работу, мы пошли домой»:',
    },
    options: [
      { hi: 'काम ख़त्म करनाकर हम घर गए।' },
      { hi: 'काम ख़त्म कियाकर हम घर गए।' },
      { hi: 'काम ख़त्म करके हम घर गए।' },
      { hi: 'काम ख़त्म करनेकर हम घर गए।' },
    ],
    correctIndex: 2,
    explanation: {
      en: 'Verb करना takes the conjunctive participle form करके (never करनाकर).',
      ru: 'Глагол करना образует деепричастие करके.',
    },
  },
  {
    id: 'morph:28-maternal-uncle',
    prompt: {
      en: 'Which Hindi kinship word specifically names your mother’s brother?',
      ru: 'Какое слово обозначает именно брата матери (дядю по материнской линии)?',
    },
    options: [
      { hi: 'ताऊ' },
      { hi: 'चाचा' },
      { hi: 'फूफा' },
      { hi: 'मामा' },
    ],
    correctIndex: 3,
    explanation: {
      en: 'मामा is mother’s brother; ताऊ (elder) and चाचा (younger) are father’s brothers, while फूफा is father’s sister’s husband.',
      ru: 'मामा — брат матери, ताऊ/चाचा — братья отца, а फूफा — муж сестры отца.',
    },
  },
];
