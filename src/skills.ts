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
    name: 'Breakthrough · Complete A1 Foundation',
    hindi: 'प्रारंभिक परिचय (A1 · 12 इकाइयाँ)',
    purpose: 'Build complete A1 foundations across 12 units: script and phonology contrasts, greetings, cafés, city directions, shopping, family, clock routines, numbers 0 to 100, weekdays, colours, clothes, meals, study, and weather.',
    targets: {
      grammar: 'Use present copula हूँ/है/हो/हैं, polite आप vs तुम, oblique -आ -> -ए and plural -ओं, का/के/की, habitual -ता/-ती/-ते, adjective agreement, मत prohibitions, and को + भाषा आना.',
      reading: 'Understand signs, café menus, calendars, family notes, meal boards, schedules, and short personal letters in clean Devanagari.',
      listening: 'Catch numbers, weekdays, prices, colours, times, and locations in slow synthetic hi-IN prompts before checking the hidden transcript.',
      writing: 'Write 3 to 4 connected sentences introducing yourself, describing outfits or meals, stating schedules, and expressing hobbies with भी and ही.',
      speaking: 'Complete supported A1 exchanges with polite -इए requests, clear aspiration and retroflex contrasts, and natural SOV pacing.',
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
        focus: 'Combine core prices, family possessives, and habitual routines.',
        unitIds: [
          'lesson:a1-04-local-market-shop',
          'lesson:a1-05-home-and-family',
          'lesson:a1-06-daily-routine',
        ],
      },
      {
        title: 'Script, numbers, and everyday descriptions',
        focus: 'Master Devanagari matras/conjuncts/schwa rules, 0 to 100, weekdays, colours, and clothes.',
        unitIds: [
          'lesson:a1-07-devanagari-and-sounds',
          'lesson:a1-08-numbers-days-and-calendar',
          'lesson:a1-09-people-colours-and-clothes',
        ],
      },
      {
        title: 'Meals, study, and free time',
        focus: 'Consolidate polite imperatives with मत, को + आना language skills, weather, and hobbies.',
        unitIds: [
          'lesson:a1-10-food-meals-and-cooking',
          'lesson:a1-11-work-study-and-languages',
          'lesson:a1-12-weather-hobbies-and-free-time',
        ],
      },
    ],
    nextEvidence: 'Complete all 12 A1 units, retrieve core A1 vocabulary in flashcards, and test yourself in role-play before moving into A2.',
  },
  A2: {
    name: 'Waystage · Complete A2 Independence',
    hindi: 'व्यावहारिक संवाद (A2 · 14 इकाइयाँ)',
    purpose: 'Master all 14 A2 units: train travel, health experiencers, weekend ने narratives, plans, hotels, repair, comparisons with से/सबसे, modals, past aspect, conjunct verbs, conditionals/relatives, festivals, extended kinship, registers, and numbers 1 to 100.',
    targets: {
      grammar: 'Control progressive रहा, obligative, को experiencers, split-ergative ने, future, presumptive होगा, subjunctive, -जिए imperatives, modals, past -ता था/रहा था, अपना, अगर...तो, जो...वह, -कर sequencing, and -आ- causatives.',
      reading: 'Follow platform notices, clinic notes, childhood diaries, errand notes, formal Shuddh signage, and festival invitations.',
      listening: 'Extract trip details, symptoms, comparisons, kinship relations, register shifts, and fractional times from synthetic hi-IN clips.',
      writing: 'Compose connected 3 to 4 sentence diaries, errand notes, kinship stories, conditional advice, and presumptive guesses.',
      speaking: 'Sustain familiar transactions, compare choices, narrate family visits, contrast spoken vs formal terms, and handle clarification politely.',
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
      {
        title: 'Comparisons, modals, and past aspect',
        focus: 'Contrast से/सबसे/वाला, bare-stem modals without ने, -ता था/रहा था, and अपना.',
        unitIds: [
          'lesson:a2-07-comparisons-and-shopping',
          'lesson:a2-08-ability-permission-and-completion',
          'lesson:a2-09-past-habits-and-ongoing-stories',
        ],
      },
      {
        title: 'Errands, conditionals, and festivals',
        focus: 'Unify conjunct verbs, compound postpositions, अगर...तो, जो...वह, and causative pairs.',
        unitIds: [
          'lesson:a2-10-conjunct-verbs-and-daily-errands',
          'lesson:a2-11-conditions-relatives-and-advice',
          'lesson:a2-12-festivals-causatives-and-messages',
        ],
      },
      {
        title: 'Extended kinship, registers, and precision',
        focus: 'Master paternal/maternal kinship, -कर sequencing, Shuddh vs colloquial doublets, presumptive होगा, and 1 to 100 fractions.',
        unitIds: [
          'lesson:a2-13-extended-family-and-kinship',
          'lesson:a2-14-registers-presumptive-and-numbers',
        ],
      },
    ],
    nextEvidence: 'Complete all 14 A2 units, self-review your writing and speaking prompts, and keep A1/A2 flashcards active.',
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
