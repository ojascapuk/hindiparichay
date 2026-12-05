import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { ReadingAids, SupportCopy } from './BilingualText.js';
import type { BilingualText, SupportLang } from './text.js';

type PillarFilter = 'all' | 'script' | 'verbs' | 'case' | 'time';

interface LeapExample {
  hi: string;
  latinApprox: string;
  cyrillicApprox: string;
  meaning: BilingualText;
}

interface StructuralPillar {
  id: Exclude<PillarFilter, 'all'>;
  number: string;
  title: BilingualText;
  focusTag: BilingualText;
  a1Title: BilingualText;
  a1Summary: BilingualText;
  a1Examples: LeapExample[];
  a2Title: BilingualText;
  a2Summary: BilingualText;
  a2Examples: LeapExample[];
}

const structuralPillars: readonly StructuralPillar[] = [
  {
    id: 'script',
    number: 'PILLAR 01',
    title: {
      en: 'Script and orthography',
      ru: 'Письмо и орфография',
    },
    focusTag: {
      en: 'Matras to conjuncts',
      ru: 'От матра к лигатурам',
    },
    a1Title: {
      en: 'A1 Breakthrough',
      ru: 'A1 Прорыв',
    },
    a1Summary: {
      en: 'Core vowels and consonants, dependent vowel signs (matras), and word-final schwa deletion.',
      ru: 'Базовые гласные и согласные, знаки матра и редукция конечного шва.',
    },
    a1Examples: [
      {
        hi: 'भारत',
        latinApprox: 'bhaarat',
        cyrillicApprox: 'бхарат',
        meaning: {
          en: 'India (word-final schwa dropped)',
          ru: 'Индия (конечный шва не читается)',
        },
      },
      {
        hi: 'किताब',
        latinApprox: 'kitaab',
        cyrillicApprox: 'китаб',
        meaning: {
          en: 'book (short i matra and final schwa drop)',
          ru: 'книга (знак ि слева и без конечного шва)',
        },
      },
    ],
    a2Title: {
      en: 'A2 Waystage',
      ru: 'A2 Предпороговый',
    },
    a2Summary: {
      en: 'Full conjuncts (क्ष, त्र, ज्ञ, र-forms), pre-base short i wrapping clusters, nukta loans, and medial schwa syncope.',
      ru: 'Лигатуры (क्ष, त्र, ज्ञ, формы र), краткое ि перед кластером, нукта и срединное выпадение шва.',
    },
    a2Examples: [
      {
        hi: 'लखनऊ',
        latinApprox: 'lakhnaoo',
        cyrillicApprox: 'лакхнау',
        meaning: {
          en: 'Lucknow (medial schwa drops cleanly)',
          ru: 'Лакхнау (выпадает срединный шва)',
        },
      },
      {
        hi: 'शक्ति',
        latinApprox: 'shakti',
        cyrillicApprox: 'шакти',
        meaning: {
          en: 'strength (pre-base short i wraps full conjunct क्त)',
          ru: 'сила (знак ि огибает всю лигатуру क्त)',
        },
      },
    ],
  },
  {
    id: 'verbs',
    number: 'PILLAR 02',
    title: {
      en: 'Tense, aspect, and ergativity',
      ru: 'Время, вид и эргативность',
    },
    focusTag: {
      en: 'Subject agreement to object ने',
      ru: 'От подлежащего к объекту с ने',
    },
    a1Title: {
      en: 'A1 Breakthrough',
      ru: 'A1 Прорыв',
    },
    a1Summary: {
      en: 'Present copula, habitual and continuous aspects with direct subject gender/number agreement.',
      ru: 'Связка настоящего времени, обычный и длительный виды с согласованием по подлежащему.',
    },
    a1Examples: [
      {
        hi: 'बहन पढ़ती है।',
        latinApprox: 'bahan padhtee hai.',
        cyrillicApprox: 'бахан падхти хэ.',
        meaning: {
          en: 'Sister reads (verb agrees with feminine subject)',
          ru: 'Сестра читает (глагол согласован с बहन)',
        },
      },
      {
        hi: 'वे घर जा रहे हैं।',
        latinApprox: 've ghar jaa rahe hain.',
        cyrillicApprox: 'ве гхар джа рахе хэн.',
        meaning: {
          en: 'They are going home (progressive plural)',
          ru: 'Они идут домой (длительный вид)',
        },
      },
    ],
    a2Title: {
      en: 'A2 Waystage',
      ru: 'A2 Предпороговый',
    },
    a2Summary: {
      en: 'Past habitual, future, subjunctive, presumptive, conjunctive -कर, and split-ergative ने object agreement.',
      ru: 'Прошедшее привычное, будущее, сослагательное, предположительное, -कर и эргатив с ने.',
    },
    a2Examples: [
      {
        hi: 'मैंने किताब पढ़ी।',
        latinApprox: 'mainne kitaab padhee.',
        cyrillicApprox: 'мэнне китаб падхи.',
        meaning: {
          en: 'I read the book (feminine verb agrees with किताब)',
          ru: 'Я прочитал книгу (глагол согласован с किताब)',
        },
      },
      {
        hi: 'वह घर पर होगा।',
        latinApprox: 'vah ghar par hogaa.',
        cyrillicApprox: 'вах гхар пар хога.',
        meaning: {
          en: 'He is probably at home right now (presumptive)',
          ru: 'Он, должно быть, сейчас дома',
        },
      },
    ],
  },
  {
    id: 'case',
    number: 'PILLAR 03',
    title: {
      en: 'Case, possession, and experiencers',
      ru: 'Падежи, обладание и дативные конструкции',
    },
    focusTag: {
      en: 'Direct to oblique and dative',
      ru: 'От прямого к косвенному и को',
    },
    a1Title: {
      en: 'A1 Breakthrough',
      ru: 'A1 Прорыв',
    },
    a1Summary: {
      en: 'Core simple postpositions (में, पर, से, को, का/के/की) and three-tier politeness (तू, तुम, आप).',
      ru: 'Базовые простые послелоги и три уровня вежливости (तू, तुम, आप).',
    },
    a1Examples: [
      {
        hi: 'राम की बहन',
        latinApprox: 'raam kee bahan',
        cyrillicApprox: 'рам ки бахан',
        meaning: {
          en: 'Ram’s sister (possessive agrees with feminine बहन)',
          ru: 'Сестра Рама (की по женскому роду बहन)',
        },
      },
      {
        hi: 'बड़े कमरे में',
        latinApprox: 'bade kamre men',
        cyrillicApprox: 'баде камре мен',
        meaning: {
          en: 'in the big room (oblique -आ -> -ए)',
          ru: 'в большой комнате (косвенный -आ -> -ए)',
        },
      },
    ],
    a2Title: {
      en: 'A2 Waystage',
      ru: 'A2 Предпороговый',
    },
    a2Summary: {
      en: 'Oblique plural -ओं, compound postpositions (के बारे में, की वजह से), reflexive अपना, and dative को states.',
      ru: 'Косвенное мн. ч. -ओं, сложные послелоги, возвратное अपना и дательный को.',
    },
    a2Examples: [
      {
        hi: 'मेरे पास समय है।',
        latinApprox: 'mere paas samay hai.',
        cyrillicApprox: 'мере паас самэй хэ.',
        meaning: {
          en: 'I have time (portable or abstract availability via के पास)',
          ru: 'У меня есть время (через के पास)',
        },
      },
      {
        hi: 'मुझे यह अच्छा लगता है।',
        latinApprox: 'mujhe yah achchhaa lagtaa hai.',
        cyrillicApprox: 'муджхе ях аччха лагта хэ.',
        meaning: {
          en: 'I like this (dative experiencer को)',
          ru: 'Мне это нравится (дативный субъект को)',
        },
      },
    ],
  },
  {
    id: 'time',
    number: 'PILLAR 04',
    title: {
      en: 'Time, numbers, and kinship',
      ru: 'Время, числительные и родство',
    },
    focusTag: {
      en: 'Whole hours to fractions',
      ru: 'От целых часов к дробным формам',
    },
    a1Title: {
      en: 'A1 Breakthrough',
      ru: 'A1 Прорыв',
    },
    a1Summary: {
      en: 'Full-hour clock times (एक बजा / पाँच बजे), numbers 0 to 50, weekdays with को, and immediate family.',
      ru: 'Целые часы, числа до 50, дни недели с को и ближайшие члены семьи.',
    },
    a1Examples: [
      {
        hi: 'पाँच बजे',
        latinApprox: 'paanch baje',
        cyrillicApprox: 'паанч бадже',
        meaning: {
          en: 'at five o’clock',
          ru: 'в пять часов',
        },
      },
      {
        hi: 'बड़ा भाई',
        latinApprox: 'badaa bhaaee',
        cyrillicApprox: 'бада бхаи',
        meaning: {
          en: 'elder brother',
          ru: 'старший брат',
        },
      },
    ],
    a2Title: {
      en: 'A2 Waystage',
      ru: 'A2 Предпороговый',
    },
    a2Summary: {
      en: 'Irregular numerals 1 to 100, fractional clock expressions (सवा, साढ़े, पौने, डेढ़, ढाई), and paternal vs maternal kin.',
      ru: 'Числительные 1–100, дроби времени и веса, а также подробная отцовская и материнская родня.',
    },
    a2Examples: [
      {
        hi: 'पौने नौ · डेढ़ बजे',
        latinApprox: 'paune nau · dedh baje',
        cyrillicApprox: 'пауне нау · дедх бадже',
        meaning: {
          en: '8:45 (quarter to nine) and 1:30',
          ru: 'без четверти девять и половина второго',
        },
      },
      {
        hi: 'चाचा और मामा',
        latinApprox: 'chaachaa aur maamaa',
        cyrillicApprox: 'чача аур мама',
        meaning: {
          en: 'father’s younger brother vs mother’s brother',
          ru: 'дядя по отцу (младший) и дядя по матери',
        },
      },
    ],
  },
];

interface ArticulationRow {
  id: string;
  number: number;
  label: BilingualText;
  anatomy: BilingualText;
  tip: BilingualText;
  letters: string[];
  flapNote?: BilingualText;
  svgX: number;
  svgY: number;
  sampleHi: string;
  sampleLatin: string;
  sampleCyrillic: string;
  sampleMeaning: BilingualText;
}

const articulationRows: readonly ArticulationRow[] = [
  {
    id: 'velar',
    number: 1,
    label: { en: 'Velar (soft palate)', ru: 'Заднеязычные (мягкое нёбо)' },
    anatomy: { en: 'Back of the tongue meets the soft palate.', ru: 'Задняя часть спинки языка смыкается с мягким нёбом.' },
    tip: { en: 'Contrast crisp क/ग against breathy ख/घ (compare कल vs खल).', ru: 'Различайте чистые क/ग и придыхательные ख/घ.' },
    letters: ['क', 'ख', 'ग', 'घ', 'ङ'],
    svgX: 112,
    svgY: 72,
    sampleHi: 'कल · खल · घर',
    sampleLatin: 'kal · khal · ghar',
    sampleCyrillic: 'каль · кхаль · гхар',
    sampleMeaning: { en: 'tomorrow · rogue · house', ru: 'завтра · негодяй · дом' },
  },
  {
    id: 'palatal',
    number: 2,
    label: { en: 'Palatal (hard palate)', ru: 'Среднеязычные (твёрдое нёбо)' },
    anatomy: { en: 'Middle blade of the tongue rises to the hard palate.', ru: 'Средняя часть языка поднимается к твёрдому нёбу.' },
    tip: { en: 'True affricates; pronounce च/छ cleanly without a heavy hissing ch.', ru: 'Мягкие аффрикаты; छ требует заметного придыхания.' },
    letters: ['च', 'छ', 'ज', 'झ', 'ञ'],
    svgX: 158,
    svgY: 64,
    sampleHi: 'चाय · छत · जल',
    sampleLatin: 'chaay · chhat · jal',
    sampleCyrillic: 'чай · чхат · джаль',
    sampleMeaning: { en: 'tea · roof · water', ru: 'чай · крыша · вода' },
  },
  {
    id: 'retroflex',
    number: 3,
    label: { en: 'Retroflex (curled tongue)', ru: 'Ретрофлексные (загиб языка)' },
    anatomy: { en: 'Curl the tongue tip back toward the roof ridge.', ru: 'Кончик языка загибается назад к твёрдому нёбу.' },
    tip: { en: 'Distinct from English t/d; flapped ड़ and ढ़ snap the curled tongue swiftly forward.', ru: 'Не смешивайте с зубными; одноударные ड़ и ढ़ быстро отщёлкивают язык вперёд.' },
    letters: ['ट', 'ठ', 'ड (ड़)', 'ढ (ढ़)', 'ण'],
    flapNote: {
      en: 'Intervocalic flaps ड़ (unasp.) and ढ़ (asp.) appear in सड़क, बड़ा, पढ़ना, and सीढ़ी.',
      ru: 'Одноударные ड़ и ढ़ звучат между гласными: सड़क, बड़ा, पढ़ना, सीढ़ी.',
    },
    svgX: 196,
    svgY: 70,
    sampleHi: 'ट्रेन · डाल · सड़क · सीढ़ी',
    sampleLatin: 'train · daal · sadak · seedhee',
    sampleCyrillic: 'трейн · даль · садак · сидхи',
    sampleMeaning: { en: 'train · branch · road · stairs', ru: 'поезд · ветка · дорога · лестница' },
  },
  {
    id: 'dental',
    number: 4,
    label: { en: 'Dental (upper teeth)', ru: 'Зубные (верхние зубы)' },
    anatomy: { en: 'Tongue tip presses squarely against the back of the upper front teeth.', ru: 'Кончик языка упирается прямо в заднюю стенку верхних зубов.' },
    tip: { en: 'Russian speakers already have clean dental त/द/न; keep थ and ध breathy and soft.', ru: 'Зубные त/द/न близки к русским т/д/н; следите за выдохом в थ и ध.' },
    letters: ['त', 'थ', 'द', 'ध', 'न'],
    svgX: 224,
    svgY: 88,
    sampleHi: 'तुम · थाली · दाल · धूप',
    sampleLatin: 'tum · thaalee · daal · dhoop',
    sampleCyrillic: 'тум · тхали · даль · дхуп',
    sampleMeaning: { en: 'you · platter · lentils · sunshine', ru: 'ты · поднос · дал · солнце' },
  },
  {
    id: 'labial',
    number: 5,
    label: { en: 'Labial (both lips)', ru: 'Губные (обе губы)' },
    anatomy: { en: 'Both upper and lower lips close briefly before release.', ru: 'Верхняя и нижняя губы смыкаются перед произнесением.' },
    tip: { en: 'Separate bilabial aspirated फ (both lips, burst of air) from labio-dental loan फ़ (lower lip on upper teeth).', ru: 'Различайте губно-губной फ (оба губы с выдохом) и заимствованный फ़ (русский «ф»).' },
    letters: ['प', 'फ', 'ब', 'भ', 'म'],
    svgX: 244,
    svgY: 112,
    sampleHi: 'पल · फल · भाई · साफ़',
    sampleLatin: 'pal · phal · bhaaee · saaf',
    sampleCyrillic: 'паль · пхаль · бхаи · саф',
    sampleMeaning: { en: 'moment · fruit · brother · clean', ru: 'миг · плод · брат · чистый' },
  },
];

const minimalContrasts: readonly {
  kind: BilingualText;
  pairHi: string;
  latinApprox: string;
  cyrillicApprox: string;
  meaning: BilingualText;
}[] = [
  {
    kind: { en: 'Vowel length', ru: 'Долгота гласного' },
    pairHi: 'कम · काम',
    latinApprox: 'kam · kaam',
    cyrillicApprox: 'кам · каам',
    meaning: { en: 'less vs work', ru: 'мало — работа' },
  },
  {
    kind: { en: 'Aspiration', ru: 'Придыхание' },
    pairHi: 'पल · फल',
    latinApprox: 'pal · phal',
    cyrillicApprox: 'паль · пхаль',
    meaning: { en: 'moment vs fruit', ru: 'мгновение — плод' },
  },
  {
    kind: { en: 'Dental vs retroflex', ru: 'Зубной — ретрофлексный' },
    pairHi: 'दाल · डाल',
    latinApprox: 'daal · daal',
    cyrillicApprox: 'даль · даль',
    meaning: { en: 'lentils vs branch', ru: 'чечевица — ветка' },
  },
  {
    kind: { en: 'Gemination', ru: 'Удвоение согласного' },
    pairHi: 'बचा · बच्चा',
    latinApprox: 'bachaa · bachchaa',
    cyrillicApprox: 'бача · бачча',
    meaning: { en: 'survived vs child', ru: 'спасся — ребёнок' },
  },
];

const hourBenchmarks: readonly {
  level: string;
  title: BilingualText;
  hindiHours: string;
  hindiPct: number;
  genericLabel: BilingualText;
  genericHours: string;
  genericPct: number;
  band: 'focal' | 'context';
}[] = [
  {
    level: 'A1',
    title: { en: 'Breakthrough', ru: 'Прорыв' },
    hindiHours: '~120 h',
    hindiPct: 16,
    genericLabel: { en: 'Generic CEFR', ru: 'Базовый CEFR' },
    genericHours: '90–100 h',
    genericPct: 13,
    band: 'focal',
  },
  {
    level: 'A2',
    title: { en: 'Waystage', ru: 'Предпороговый' },
    hindiHours: '~270 h',
    hindiPct: 35,
    genericLabel: { en: 'Generic CEFR', ru: 'Базовый CEFR' },
    genericHours: '180–200 h',
    genericPct: 26,
    band: 'focal',
  },
  {
    level: 'B1',
    title: { en: 'Threshold (context)', ru: 'Пороговый (ориентир)' },
    hindiHours: '~500 h',
    hindiPct: 64,
    genericLabel: { en: 'Generic CEFR', ru: 'Базовый CEFR' },
    genericHours: '350–400 h',
    genericPct: 50,
    band: 'context',
  },
  {
    level: 'B2',
    title: { en: 'Vantage (context)', ru: 'Продвинутый (ориентир)' },
    hindiHours: '~780 h',
    hindiPct: 100,
    genericLabel: { en: 'Generic CEFR', ru: 'Базовый CEFR' },
    genericHours: '500–600 h',
    genericPct: 77,
    band: 'context',
  },
];

const calibrationRows: readonly {
  scaleLevel: BilingualText;
  receptive: string;
  productive: string;
  band: 'a1' | 'a2' | 'other';
}[] = [
  {
    scaleLevel: { en: 'Foundational A1 survival', ru: 'Начальный уровень A1' },
    receptive: 'A1.1–A1.2',
    productive: 'A1',
    band: 'a1',
  },
  {
    scaleLevel: { en: 'Waystage A2 transition', ru: 'Переход к A2' },
    receptive: 'A1.2–A2',
    productive: 'A2',
    band: 'a2',
  },
  {
    scaleLevel: { en: 'Balanced A2 competence', ru: 'Уверенный A2' },
    receptive: 'A2–B1.1 (listening and reading)',
    productive: 'A2–B1.1 (speaking and writing)',
    band: 'a2',
  },
];

export function StructuralLeapPanel({
  supportLang,
  showLatin,
  showCyrillic,
  speak,
}: {
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
}) {
  const [filter, setFilter] = useState<PillarFilter>('all');
  const visiblePillars =
    filter === 'all' ? structuralPillars : structuralPillars.filter((item) => item.id === filter);

  return (
    <section className="blueprint-panel" aria-labelledby="structural-leap-title">
      <div className="blueprint-head">
        <div>
          <span className="eyebrow">A1 TO A2 TRANSITION · FOUR PILLARS</span>
          <h2 id="structural-leap-title">What changes between A1 and A2 in Hindi.</h2>
          <p>
            Advancing from A1 to A2 requires mastering Devanagari conjuncts and medial schwa deletion, split-ergative{' '}
            <span lang="hi">ने</span> agreement, dative experiencers, and fractional time with extended kinship.
          </p>
        </div>
      </div>

      <div className="blueprint-filter-bar" role="group" aria-label="Filter structural pillars">
        {(
          [
            ['all', 'All pillars'],
            ['script', 'Script'],
            ['verbs', 'Verbs and past'],
            ['case', 'Case and syntax'],
            ['time', 'Time and lexicon'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            className="btn-filter"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="leap-grid">
        {visiblePillars.map((pillar) => (
          <article className="leap-card" key={pillar.id}>
            <div className="leap-card-head">
              <span className="eyebrow muted">{pillar.number}</span>
              <h3>
                <SupportCopy text={pillar.title} supportLang={supportLang} />
              </h3>
              <span className="leap-focus-pill">
                <SupportCopy text={pillar.focusTag} supportLang={supportLang} />
              </span>
            </div>

            <div className="leap-columns">
              <div className="leap-col leap-col-a1">
                <span className="level-tag">
                  <SupportCopy text={pillar.a1Title} supportLang={supportLang} />
                </span>
                <p className="leap-summary">
                  <SupportCopy text={pillar.a1Summary} supportLang={supportLang} />
                </p>
                <div className="leap-examples">
                  {pillar.a1Examples.map((item) => (
                    <div className="leap-example-box" key={item.hi}>
                      <div className="leap-example-top">
                        <strong lang="hi">{item.hi}</strong>
                        <button
                          className="icon-btn"
                          onClick={() => speak(item.hi)}
                          aria-label={`Listen to ${item.hi}`}
                        >
                          <Volume2 size={16} />
                        </button>
                      </div>
                      <ReadingAids
                        latinApprox={item.latinApprox}
                        cyrillicApprox={item.cyrillicApprox}
                        showLatin={showLatin}
                        showCyrillic={showCyrillic}
                      />
                      <span className="leap-meaning">
                        <SupportCopy text={item.meaning} supportLang={supportLang} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="leap-col leap-col-a2">
                <span className="level-tag leap-tag-a2">
                  <SupportCopy text={pillar.a2Title} supportLang={supportLang} />
                </span>
                <p className="leap-summary">
                  <SupportCopy text={pillar.a2Summary} supportLang={supportLang} />
                </p>
                <div className="leap-examples">
                  {pillar.a2Examples.map((item) => (
                    <div className="leap-example-box" key={item.hi}>
                      <div className="leap-example-top">
                        <strong lang="hi">{item.hi}</strong>
                        <button
                          className="icon-btn"
                          onClick={() => speak(item.hi)}
                          aria-label={`Listen to ${item.hi}`}
                        >
                          <Volume2 size={16} />
                        </button>
                      </div>
                      <ReadingAids
                        latinApprox={item.latinApprox}
                        cyrillicApprox={item.cyrillicApprox}
                        showLatin={showLatin}
                        showCyrillic={showCyrillic}
                      />
                      <span className="leap-meaning">
                        <SupportCopy text={item.meaning} supportLang={supportLang} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ArticulationLabPanel({
  supportLang,
  showLatin,
  showCyrillic,
  speak,
}: {
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>('retroflex');
  const active = articulationRows.find((row) => row.id === selectedId) ?? articulationRows[2];

  return (
    <section className="blueprint-panel articulation-lab" aria-labelledby="articulation-lab-title">
      <div className="blueprint-head">
        <div>
          <span className="eyebrow">PHONOLOGY AND ARTICULATION LAB</span>
          <h2 id="articulation-lab-title">Where Hindi consonants are articulated and contrasted.</h2>
          <p>
            Select any of the five places of articulation from throat to lips to inspect tongue placement, hear contrast
            words in <span lang="hi">देवनागरी</span>, and practice meaning-bearing contrasts.
          </p>
        </div>
      </div>

      <div className="articulation-layout">
        <div className="articulation-svg-wrap">
          <svg
            viewBox="0 0 320 200"
            className="articulation-svg"
            role="img"
            aria-label="Schematic five-place Hindi consonant articulation diagram from velar to labial"
          >
            {/* Schematic sagittal vocal tract silhouette */}
            <path
              className="tract-outline"
              d="M50 175 C52 120 75 60 138 42 C192 26 238 48 258 92 L248 106 L252 124 C236 146 212 152 192 152 L192 175"
            />
            <path
              className="tract-tongue"
              d="M92 162 C98 118 134 94 176 94 C205 94 224 102 232 114 C216 128 190 132 160 136 L142 166"
            />
            {articulationRows.map((row) => {
              const isSelected = row.id === active.id;
              return (
                <g
                  key={row.id}
                  className={`articulation-pin ${isSelected ? 'selected' : ''}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${row.number}. ${row.label.en}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(row.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setSelectedId(row.id);
                    }
                  }}
                >
                  <circle cx={row.svgX} cy={row.svgY} r={isSelected ? 15 : 12} />
                  <text x={row.svgX} y={row.svgY + 4}>
                    {row.number}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="articulation-selector" role="group" aria-label="Articulation points">
            {articulationRows.map((row) => (
              <button
                key={row.id}
                className="btn-filter"
                aria-pressed={row.id === active.id}
                onClick={() => setSelectedId(row.id)}
              >
                {row.number}. {row.id[0].toUpperCase() + row.id.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="articulation-detail">
          <span className="level-tag">
            #{active.number} · <SupportCopy text={active.label} supportLang={supportLang} />
          </span>
          <p className="articulation-anatomy">
            <SupportCopy text={active.anatomy} supportLang={supportLang} />
          </p>
          <p className="articulation-tip">
            <SupportCopy text={active.tip} supportLang={supportLang} />
          </p>
          {active.flapNote && (
            <p className="articulation-flap">
              <SupportCopy text={active.flapNote} supportLang={supportLang} />
            </p>
          )}
          <div className="consonant-row-chips" aria-label="Row consonants">
            {active.letters.map((glyph) => (
              <button
                key={glyph}
                className="glyph-chip"
                onClick={() => speak(glyph.replace(/[()]/g, ' '))}
                lang="hi"
              >
                {glyph}
              </button>
            ))}
          </div>

          <div className="leap-example-box">
            <div className="leap-example-top">
              <strong lang="hi">{active.sampleHi}</strong>
              <button
                className="icon-btn"
                onClick={() => speak(active.sampleHi)}
                aria-label={`Listen to ${active.sampleHi}`}
              >
                <Volume2 size={18} />
              </button>
            </div>
            <ReadingAids
              latinApprox={active.sampleLatin}
              cyrillicApprox={active.sampleCyrillic}
              showLatin={showLatin}
              showCyrillic={showCyrillic}
            />
            <span className="leap-meaning">
              <SupportCopy text={active.sampleMeaning} supportLang={supportLang} />
            </span>
          </div>
        </div>
      </div>

      <div className="contrasts-strip" aria-label="Four meaning-bearing phonological contrasts">
        {minimalContrasts.map((item) => (
          <div className="contrast-card" key={item.pairHi}>
            <span className="eyebrow muted">
              <SupportCopy text={item.kind} supportLang={supportLang} />
            </span>
            <div className="leap-example-top">
              <strong lang="hi">{item.pairHi}</strong>
              <button
                className="icon-btn"
                onClick={() => speak(item.pairHi)}
                aria-label={`Listen to ${item.pairHi}`}
              >
                <Volume2 size={16} />
              </button>
            </div>
            <ReadingAids
              latinApprox={item.latinApprox}
              cyrillicApprox={item.cyrillicApprox}
              showLatin={showLatin}
              showCyrillic={showCyrillic}
            />
            <span className="leap-meaning">
              <SupportCopy text={item.meaning} supportLang={supportLang} />
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function StudyBenchmarksPanel({
  supportLang,
}: {
  supportLang: SupportLang;
}) {
  return (
    <section className="blueprint-panel study-benchmarks" aria-labelledby="study-benchmarks-title">
      <div className="blueprint-head">
        <div>
          <span className="eyebrow">STUDY TIMELINES AND SKILL CALIBRATION</span>
          <h2 id="study-benchmarks-title">Realistic study hours and receptive vs productive pacing.</h2>
          <p>
            {supportLang === 'ru'
              ? 'Хинди требует дополнительного времени на освоение деванагари, придыхательных и ретрофлексных согласных и порядка слов SOV — примерно на 20–35% больше часов на A1–A2, чем в европейских языках с латиницей.'
              : 'Learning Devanagari, aspirated and retroflex contrasts, and SOV morphosyntax takes roughly 20 to 35 percent more guided and self-study hours at A1 and A2 than generic European-language baselines.'}
          </p>
        </div>
      </div>

      <div className="benchmark-stats">
        <div className="benchmark-stat">
          <span>A1 Breakthrough</span>
          <strong>~120 h</strong>
          <small>vs 90–100 h generic baseline</small>
        </div>
        <div className="benchmark-stat">
          <span>A2 Waystage</span>
          <strong>~270 h</strong>
          <small>vs 180–200 h generic baseline</small>
        </div>
        <div className="benchmark-stat">
          <span>Active A1–A2 core</span>
          <strong>480+ items</strong>
          <small>curated senses toward ~1,000+ everyday lemmas</small>
        </div>
        <div className="benchmark-stat">
          <span>Long-range fluency</span>
          <strong>~1,000+ h</strong>
          <small>typical FSI Category III multi-level trajectory</small>
        </div>
      </div>

      <div className="benchmark-bars" aria-label="Cumulative guided and self-study hour comparison">
        {hourBenchmarks.map((row) => (
          <div className={`benchmark-row benchmark-${row.band}`} key={row.level}>
            <div className="benchmark-label">
              <strong>{row.level}</strong>
              <span>
                <SupportCopy text={row.title} supportLang={supportLang} />
              </span>
            </div>
            <div className="benchmark-tracks">
              <div className="benchmark-track-line">
                <div className="benchmark-fill hindi" style={{ width: `${row.hindiPct}%` }} />
                <span>Hindi: {row.hindiHours}</span>
              </div>
              <div className="benchmark-track-line">
                <div className="benchmark-fill generic" style={{ width: `${row.genericPct}%` }} />
                <span>
                  {supportLang === 'ru' ? row.genericLabel.ru : row.genericLabel.en}: {row.genericHours}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="table-scroll" tabIndex={0} role="region" aria-label="Receptive and productive calibration">
        <table className="calibration-table">
          <thead>
            <tr>
              <th>Stage</th>
              <th>Receptive (Reading and Listening)</th>
              <th>Productive (Speaking and Writing)</th>
            </tr>
          </thead>
          <tbody>
            {calibrationRows.map((row) => (
              <tr key={row.scaleLevel.en}>
                <td>
                  <SupportCopy text={row.scaleLevel} supportLang={supportLang} />
                </td>
                <td>{row.receptive}</td>
                <td>{row.productive}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="scope-inline">
        {supportLang === 'ru'
          ? 'Внимание: для хинди не существует единого международного экзамена CEFR. Шкала здесь отражает педагогические ориентиры для самостоятельной практики и не заменяет официальной сертификации.'
          : 'Important scope note: Hindi has no single universal CEFR examination board. Progress, XP, and level maps in this portal serve calm self-study only and do not constitute official language certification.'}
      </p>
    </section>
  );
}
