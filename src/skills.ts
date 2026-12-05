import type { CefrLevel } from './levels.js';

export const practiceSkills = ['grammar', 'reading', 'listening', 'writing', 'speaking'] as const;
export type PracticeSkill = (typeof practiceSkills)[number];

export const skillLabels: Record<PracticeSkill, string> = {
  grammar: 'Grammar and vocabulary',
  reading: 'Reading',
  listening: 'Listening',
  writing: 'Writing',
  speaking: 'Speaking',
};

export interface CefrStage {
  name: string;
  hindi: string;
  purpose: string;
  targets: Record<PracticeSkill, string>;
  sequence: { title: string; focus: string; unitIds: string[] }[];
  nextEvidence: string;
}

export const cefrStages: Record<CefrLevel, CefrStage> = {
  A1: {
    name: 'Breakthrough · Foundation',
    hindi: 'प्रारंभिक परिचय (A1)',
    purpose: 'Handle concrete personal needs, polite greetings, café orders, city directions, local shopping, family descriptions, and daily clock routines.',
    targets: {
      grammar: 'Use present copula हूँ/है/हो/हैं, polite आप vs familiar तुम, simple and compound postpositions, oblique singular, का/के/की, and habitual -ता/-ती/-ते.',
      reading: 'Understand short signs, café menus, neighbourhood directions, shopping lists, and simple daily journals.',
      listening: 'Catch key numbers, times, prices, and places in slow synthetic hi-IN prompts before checking the hidden transcript.',
      writing: 'Write 3 to 4 simple connected sentences introducing yourself, describing family, or sharing daily times.',
      speaking: 'Complete short 30 to 60 second supported exchanges with polite requests (कृपया, दीजिए) and clear aspiration.',
    },
    sequence: [
      {
        title: 'Connections, cafés, and directions',
        focus: 'Establish SOV order, dative चाहिए/पसंद, and postpositional oblique shifts.',
        unitIds: [
          'lesson:a1-01-first-connections',
          'lesson:a1-02-chai-stall-cafe',
          'lesson:a1-03-city-directions',
        ],
      },
      {
        title: 'Markets, family, and daily time',
        focus: 'Combine numerals, gender plurals, possessive का/के/की, and habitual routines.',
        unitIds: [
          'lesson:a1-04-local-market-shop',
          'lesson:a1-05-home-and-family',
          'lesson:a1-06-daily-routine',
        ],
      },
    ],
    nextEvidence: 'Complete the 6 A1 units, retrieve core A1 vocabulary in flashcards, and test yourself in role-play before moving into A2.',
  },
  A2: {
    name: 'Waystage · Everyday independence',
    hindi: 'व्यावहारिक संवाद (A2)',
    purpose: 'Navigate train travel, describe health symptoms, narrate weekend events with split-ergative ने, make plans, solve hotel issues, and repair conversations.',
    targets: {
      grammar: 'Contrast progressive रहा/रही/रहे, obligative होना/पड़ना, ko experiencers, split-ergative ने vs intransitive past, future -गा/-गी/-गे, subjunctive, and -जिए imperatives.',
      reading: 'Follow platform notices, clinic notes, personal weekend diaries, invitations, and guest cards.',
      listening: 'Extract platform numbers, symptoms, past events, and polite requests from synthetic hi-IN clips.',
      writing: 'Compose 3 to 4 sentence messages reporting symptoms, recounting weekend events, or requesting hotel help.',
      speaking: 'Sustain 2 to 3 minute familiar transactions, explain reasons with क्योंकि/इसलिए, and ask for clarification politely.',
    },
    sequence: [
      {
        title: 'Travel, health, and weekend stories',
        focus: 'Master progressive, obligative, dative experiencers, and split-ergative ने alignment.',
        unitIds: [
          'lesson:a2-01-travel-train-tickets',
          'lesson:a2-02-practical-health-needs',
          'lesson:a2-03-weekend-stories',
        ],
      },
      {
        title: 'Invitations, stays, and conversation repair',
        focus: 'Combine future plans, subjunctive invitations, polite -जिए requests, and कि opinion clauses.',
        unitIds: [
          'lesson:a2-04-invitations-and-plans',
          'lesson:a2-05-hotel-stay',
          'lesson:a2-06-conversation-repair',
        ],
      },
    ],
    nextEvidence: 'Complete all 6 A2 units, self-review your writing and speaking prompts, and keep A1/A2 flashcards active.',
  },
  B1: {
    name: 'Threshold · Independent user',
    hindi: 'स्वतंत्र संवाद (B1)',
    purpose: 'Handle unfamiliar travel situations, express opinions and comparisons, and connect experiences cleanly.',
    targets: {
      grammar: 'Relative-correlative clauses (जो...वह), compound verbs, passive-like intransitives, and nuanced aspectual contrasts.',
      reading: 'Read short articles, personal narratives, and practical notices with light support.',
      listening: 'Follow clear everyday explanations on familiar work, study, and travel topics.',
      writing: 'Write connected paragraphs explaining reasons, pros and cons, and personal experiences.',
      speaking: 'Handle unprepared conversations on familiar topics and sustain explanations.',
    },
    sequence: [],
    nextEvidence: 'Focused B1 lessons are in development and will be published once authored and verified.',
  },
  B2: {
    name: 'Vantage · Upper intermediate',
    hindi: 'सशक्त अभिव्यक्ति (B2)',
    purpose: 'Sustain detailed discussion, compare viewpoints, and adjust between conversational and formal registers.',
    targets: {
      grammar: 'Participle modifiers, counterfactual conditionals, causatives in context, and discourse markers.',
      reading: 'Understand contemporary essays and workplace reports across domains.',
      listening: 'Follow extended arguments and interviews at natural pace.',
      writing: 'Draft structured arguments weighing alternatives clearly.',
      speaking: 'Participate fluently in discussion, defending viewpoints and negotiating.',
    },
    sequence: [],
    nextEvidence: 'Focused B2 lessons are planned after B1.',
  },
  C1: {
    name: 'Effective operational proficiency',
    hindi: 'उच्च दक्षता (C1)',
    purpose: 'Navigate complex material, implicit tone, and flexible Sanskritized tatsama versus Perso-Arabic register.',
    targets: {
      grammar: 'High-register nominalisation, stylistic register control, and subtle particle nuance.',
      reading: 'Interpret demanding literary, journalistic, and academic Hindi prose.',
      listening: 'Follow extended discourse even when structure is implicit.',
      writing: 'Produce well-structured, register-appropriate essays and summaries.',
      speaking: 'Express ideas smoothly and precisely without searching for expressions.',
    },
    sequence: [],
    nextEvidence: 'Focused C1 lessons are planned after B2.',
  },
  C2: {
    name: 'Mastery · Precision and synthesis',
    hindi: 'प्रवीणता (C2)',
    purpose: 'Synthesize complex sources, reformulate nuances effortlessly, and adapt across spoken and formal Hindi.',
    targets: {
      grammar: 'Full command of stylistic, dialect-adjacent, and literary grammatical resources.',
      reading: 'Read virtually all written forms of Modern Standard Hindi effortlessly.',
      listening: 'Understand rapid, idiomatic speech across varied contexts.',
      writing: 'Summarise and critique complex sources coherently.',
      speaking: 'Convey finer shades of meaning accurately and reformulate smoothly.',
    },
    sequence: [],
    nextEvidence: 'Focused C2 lessons are planned after C1.',
  },
};
