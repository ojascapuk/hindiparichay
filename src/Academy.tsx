import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronRight,
  Hammer,
  Layers3,
  RotateCcw,
  Search,
  Sparkles,
  Sprout,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { ReadingAids, SupportCopy } from './BilingualText.js';
import { ArticulationLabPanel } from './BlueprintResources.js';
import {
  badgesFor,
  canSort,
  gameParts,
  meaningQuestion,
  shuffled,
  sortingRound,
  vocabularyGamePool,
  xpFor,
  type GameMode,
  type GameQuestion,
} from './academy.js';
import {
  allWords,
  course,
  posLabels,
  referenceTables,
  type RawCheck,
} from './data.js';
import { moduleFor } from './curriculum.js';
import type { CefrLevel } from './levels.js';
import { PracticePanel } from './PracticePanel.js';
import {
  affixes,
  bridgeCards,
  enrichmentDisclaimer,
  forgeTargets,
  morphologyQuestions,
  type ForgeTarget,
} from './relations.js';
import type { SupportLang } from './text.js';

type LearningProps = {
  solved: string[];
  onSolve: (id: string) => void;
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
  onStop?: () => void;
};

function formatOptionLabel(
  opt: { hi?: string; en?: string; ru?: string },
  supportLang: SupportLang,
): string {
  const parts: string[] = [];
  if (opt.hi) parts.push(opt.hi);
  if (supportLang === 'en' || supportLang === 'both') {
    if (opt.en) parts.push(opt.en);
  }
  if (supportLang === 'ru' || supportLang === 'both') {
    if (opt.ru) parts.push(opt.ru);
  }
  return parts.join(' — ');
}

export function LearningBanner({
  onCourse,
  onRoots,
  onGames,
}: {
  onCourse: () => void;
  onRoots: () => void;
  onGames: () => void;
}) {
  return (
    <section className="academy-banner">
      <div>
        <span className="eyebrow">
          <Sprout size={14} /> GROW BEYOND THE SCRIPT
        </span>
        <h2>
          Understand the pattern.
          <br />
          <em>Build a thousand possibilities.</em>
        </h2>
        <p>
          {allWords.length} vocabulary senses · {course.length} foundation units · {forgeTargets.length} word forge builds
        </p>
      </div>
      <div className="academy-banner-actions">
        <button onClick={onCourse}>
          <BookOpen size={18} />
          <span>
            Explore the course
            <small>Postpositions, ergative ने, and daily Hindi</small>
          </span>
          <ArrowRight size={16} />
        </button>
        <button onClick={onRoots}>
          <Layers3 size={18} />
          <span>
            Open the word workshop
            <small>Roots, affixes, and Hindi–Russian–English bridges</small>
          </span>
          <ArrowRight size={16} />
        </button>
        <button onClick={onGames}>
          <Trophy size={18} />
          <span>
            Play to remember
            <small>Meaning trail, word-class orchard, pattern detective</small>
          </span>
          <ArrowRight size={16} />
        </button>
      </div>
    </section>
  );
}

export function QuizCard({
  question,
  supportLang,
  onAnswer,
  speak,
}: {
  question: RawCheck | GameQuestion;
  supportLang: SupportLang;
  onAnswer: (correct: boolean) => void;
  speak?: (text: string) => void;
}) {
  const [choice, setChoice] = useState<number | null>(null);
  const correctOpt = question.options[question.correctIndex];
  const audioSample =
    'audioText' in question && question.audioText
      ? question.audioText
      : correctOpt?.hi;

  return (
    <div className="quiz-card">
      <h3>
        <SupportCopy text={question.prompt} supportLang={supportLang} />
      </h3>
      <div className="quiz-options">
        {question.options.map((option, idx) => (
          <button
            key={idx}
            disabled={choice !== null}
            className={
              choice !== null
                ? idx === question.correctIndex
                  ? 'correct-choice'
                  : idx === choice
                    ? 'wrong-choice'
                    : ''
                : ''
            }
            onClick={() => {
              setChoice(idx);
              onAnswer(idx === question.correctIndex);
            }}
          >
            <span>{formatOptionLabel(option, supportLang)}</span>
            {choice !== null && idx === question.correctIndex ? (
              <Check size={18} />
            ) : choice === idx ? (
              <X size={18} />
            ) : (
              <ChevronRight size={16} />
            )}
          </button>
        ))}
      </div>
      {choice !== null && (
        <div
          className={`answer-feedback ${
            choice === question.correctIndex ? 'correct-feedback' : 'incorrect-feedback'
          }`}
          role="status"
        >
          <strong>
            {choice === question.correctIndex
              ? 'Connection made.'
              : 'A useful mistake. Let’s notice why.'}
          </strong>
          <p>
            <b>Answer:</b> {formatOptionLabel(correctOpt, supportLang)}
          </p>
          <p>
            <SupportCopy text={question.explanation} supportLang={supportLang} />
          </p>
          {speak && audioSample && (
            <button className="text-button" onClick={() => speak(audioSample)}>
              <Volume2 size={14} />
              Hear Hindi
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function Course({
  level,
  initialUnit,
  solved,
  onSolve,
  supportLang,
  showLatin,
  showCyrillic,
  speak,
  onStop,
  onConversation,
}: LearningProps & {
  level: CefrLevel;
  initialUnit?: string;
  onConversation: (id: string) => void;
}) {
  const [strand, setStrand] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(initialUnit ?? null);
  const [attempt, setAttempt] = useState(0);
  const [hideTranslations, setHideTranslations] = useState(false);
  const [atlas, setAtlas] = useState(false);

  const module = moduleFor(level);
  const selected = module.units.find((unit) => unit.id === selectedId);
  const filtered = module.units.filter(
    (unit) =>
      (strand === 'All' || strand === unit.strand) &&
      `${unit.title.en} ${unit.title.ru} ${unit.hindiTitle} ${unit.goal.en} ${unit.goal.ru}`
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const cleared = module.units.filter((unit) =>
    unit.checks.every((q) => solved.includes(q.id)),
  ).length;

  function select(id: string | null) {
    onStop?.();
    setSelectedId(id);
    setAttempt(0);
    setHideTranslations(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  if (selected) {
    const index = module.units.indexOf(selected);
    return (
      <section className="course-reader">
        <div className="reader-breadcrumb">
          <button className="text-button" onClick={() => select(null)}>
            <ArrowLeft size={16} />
            All {level} units
          </button>
          <span>
            {level} · Unit {selected.weekNumber} · {selected.strand}
          </span>
        </div>
        <div className="reader-heading">
          <div>
            <span className="level-tag">{selected.level}</span>
            <h2>
              <span lang="hi">{selected.hindiTitle}</span> ·{' '}
              <SupportCopy text={selected.title} supportLang={supportLang} />
            </h2>
            <p>
              <SupportCopy text={selected.goal} supportLang={supportLang} />
            </p>
          </div>
          <BookOpen size={32} />
        </div>

        <div className="reader-layout">
          <div>
            <section className="reader-section">
              <span className="eyebrow muted">UNDERSTAND THE PATTERN</span>
              {selected.notes.map((note, i) => (
                <div className="numbered-note" key={i}>
                  <span>0{i + 1}</span>
                  <p>
                    <SupportCopy text={note} supportLang={supportLang} />
                  </p>
                </div>
              ))}
            </section>

            <section className="reader-section">
              <div className="examples-heading">
                <span className="eyebrow muted">HEAR IT IN CONTEXT</span>
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={hideTranslations}
                    onChange={(e) => setHideTranslations(e.target.checked)}
                  />
                  Hide translations
                </label>
              </div>
              {selected.examples.map((ex) => (
                <div className="course-example" key={ex.id}>
                  <div>
                    <p lang="hi">{ex.hi}</p>
                    <ReadingAids
                      latinApprox={ex.latinApprox}
                      cyrillicApprox={ex.cyrillicApprox}
                      showLatin={showLatin}
                      showCyrillic={showCyrillic}
                    />
                    {!hideTranslations && (
                      <small>
                        <SupportCopy
                          text={{ en: ex.en, ru: ex.ru }}
                          supportLang={supportLang}
                        />
                      </small>
                    )}
                  </div>
                  <button
                    className="icon-btn"
                    onClick={() => speak(ex.hi)}
                    aria-label={`Hear example: ${ex.hi}`}
                  >
                    <Volume2 size={18} />
                  </button>
                </div>
              ))}
            </section>
          </div>

          <aside className="reader-aside">
            <div className="challenge-card">
              <span className="eyebrow">
                <Sparkles size={14} /> TAKE IT INTO LIFE
              </span>
              <h3>
                Understanding is a beginning.
                <br />
                Using it is the point.
              </h3>
              <p>
                <SupportCopy text={selected.speakingPrompt.prompt} supportLang={supportLang} />
              </p>
              <small>
                Use your own recorder or practise with a partner. No microphone is recorded by this app.
              </small>
            </div>
            <div className="note-card">
              <span className="eyebrow muted">ENGLISH AND RUSSIAN BRIDGE</span>
              <p>
                <SupportCopy text={selected.contrastBridge} supportLang={supportLang} />
              </p>
            </div>
            <div className="note-card">
              <span className="eyebrow muted">A CONVERSATION COMPANION</span>
              <p>Practise this pattern in a full bilingual dialogue.</p>
              <button
                className="text-button companion-link"
                onClick={() => onConversation(selected.lessonId)}
              >
                Open conversation
                <ArrowRight size={14} />
              </button>
            </div>
            <div className="note-card">
              <span className="eyebrow muted">KEEP THE CLAIM HONEST</span>
              <p>
                Clearing unit checks confirms practice progress, not an official CEFR proficiency certificate.
              </p>
            </div>
          </aside>
        </div>

        <section className="reader-section course-checks">
          <div className="examples-heading">
            <div>
              <span className="eyebrow muted">TRY THE PATTERN</span>
              <h3>Check, notice, repeat.</h3>
            </div>
            <button className="text-button" onClick={() => setAttempt(attempt + 1)}>
              <RotateCcw size={14} />
              Try the checks again
            </button>
          </div>
          <div className="checks-grid">
            {selected.checks.map((question) => (
              <QuizCard
                key={`${question.id}-${attempt}`}
                question={question}
                supportLang={supportLang}
                speak={speak}
                onAnswer={(correct) => {
                  if (correct) onSolve(question.id);
                }}
              />
            ))}
          </div>
          <p className="scope-inline">
            {selected.checks.filter((q) => solved.includes(q.id)).length}/{selected.checks.length}{' '}
            unique grammar checks cleared. Correct answers earn 10 XP once.
          </p>
        </section>

        <PracticePanel
          key={selected.id}
          unit={selected}
          solved={solved}
          onSolve={onSolve}
          supportLang={supportLang}
          showLatin={showLatin}
          showCyrillic={showCyrillic}
          speak={speak}
          onStop={onStop}
        />

        <div className="lesson-navigation">
          <button
            className="btn btn-outline"
            disabled={index === 0}
            onClick={() => select(module.units[index - 1].id)}
          >
            <ArrowLeft size={16} />
            Previous {level} unit
          </button>
          <button
            className="btn btn-primary"
            disabled={index === module.units.length - 1}
            onClick={() => select(module.units[index + 1].id)}
          >
            Next {level} unit
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
    );
  }

  if (atlas) {
    return (
      <section className="reference-atlas">
        <button className="text-button" onClick={() => setAtlas(false)}>
          <ArrowLeft size={15} />
          Back to {level} units
        </button>
        <div className="section-title">
          <div>
            <span className="eyebrow muted">SHARED A1–A2 REFERENCE · NOT A LEVEL-SPECIFIC LESSON</span>
            <h2>Elementary Hindi reference tables.</h2>
          </div>
        </div>
        <p className="scope-inline">
          Devanagari vowels, consonants, matras, noun gender and oblique endings, simple and compound postpositions, pronouns, verb paradigms, extended kinship, register doublets, numbers 1 to 100, and clock time.
        </p>
        <ArticulationLabPanel
          supportLang={supportLang}
          showLatin={showLatin}
          showCyrillic={showCyrillic}
          speak={speak}
        />
        {referenceTables.map((table) => (
          <section className="reader-section" key={table.id}>
            <h3>
              <span lang="hi">{table.title.hi}</span> ·{' '}
              <SupportCopy text={table.title} supportLang={supportLang} />
            </h3>
            <p className="scope-inline">
              <SupportCopy text={table.summary} supportLang={supportLang} />
            </p>
            {table.sections.map((sec) => (
              <div key={sec.id} style={{ marginTop: 16 }}>
                <h4>
                  <SupportCopy text={sec.heading} supportLang={supportLang} />
                </h4>
                <div
                  className="table-scroll"
                  tabIndex={0}
                  role="region"
                  aria-label={`${sec.heading.en}, scrollable table`}
                >
                  <table>
                    <thead>
                      <tr>
                        {sec.columns.map((header, idx) => (
                          <th key={idx}>
                            {supportLang === 'ru'
                              ? header.ru
                              : supportLang === 'en'
                                ? header.en
                                : `${header.en} / ${header.ru}`}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sec.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </section>
        ))}
      </section>
    );
  }

  const strands = ['All', ...new Set(module.units.map((u) => u.strand))];

  return (
    <>
      <div className="course-summary">
        <div className="course-summary-copy">
          <span className="eyebrow muted">
            {level} FOUNDATION COURSE · {module.title}
          </span>
          <h2>
            Learn the system.
            <br />
            <em>Keep the conversation human.</em>
          </h2>
          <p>{module.goal}</p>
        </div>
        <div className="course-progress">
          <span className="eyebrow">YOUR PROGRESS</span>
          <div className="course-progress-count">
            <strong>{cleared}</strong>
            <span>of {module.units.length} units</span>
          </div>
          <progress
            value={cleared}
            max={module.units.length || 1}
            aria-label={`${level} units with checks cleared`}
          />
          <p>Units with grammar checks cleared</p>
        </div>
      </div>

      <div className="collection-filters course-filter">
        <label className="search-field">
          <Search size={16} />
          <input
            placeholder="Find a topic, postposition, or tense…"
            aria-label="Search course units"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Course strand"
          value={strand}
          onChange={(e) => setStrand(e.target.value)}
        >
          {strands.map((value) => (
            <option key={value} value={value}>
              {value === 'All' ? 'All strands' : value}
            </option>
          ))}
        </select>
      </div>

      <p className="results-count">
        {filtered.length} {level} units ·{' '}
        {module.units.reduce((n, unit) => n + unit.checks.length, 0)} grammar checks (plus reading and listening checks)
      </p>

      <button className="btn btn-outline atlas-button" onClick={() => setAtlas(true)}>
        <Layers3 size={17} />
        Shared A1–A2 reference tables
        <ArrowRight size={16} />
      </button>

      {!filtered.length && (
        <div className="empty-state">
          <h2>No course units found</h2>
          <button
            className="btn btn-outline"
            onClick={() => {
              setStrand('All');
              setQuery('');
            }}
          >
            Clear course filters
          </button>
        </div>
      )}

      <div className="course-grid">
        {filtered.map((unit) => {
          const correct = unit.checks.filter((q) => solved.includes(q.id)).length;
          return (
            <button className="course-tile" key={unit.id} onClick={() => select(unit.id)}>
              <div className="roadmap-top">
                <span className="eyebrow muted">
                  UNIT {unit.weekNumber} · {unit.strand}
                </span>
                <span className="level-tag">{unit.level}</span>
              </div>
              <h3>
                <span lang="hi">{unit.hindiTitle}</span> ·{' '}
                <SupportCopy text={unit.title} supportLang={supportLang} />
              </h3>
              <p>
                <SupportCopy text={unit.goal} supportLang={supportLang} />
              </p>
              <span className="book-practice-tag">Includes five-skill practice</span>
              <div className="course-tile-foot">
                <span>
                  {correct === unit.checks.length ? (
                    <>
                      <Check size={14} /> Checks cleared
                    </>
                  ) : (
                    `${correct}/${unit.checks.length} checks cleared`
                  )}
                </span>
                <ArrowRight size={16} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="scope-note">
        <BookOpen size={23} />
        <div>
          <h3>Honest foundation scope</h3>
          <p>
            The 26 foundation units establish A1 and A2 conversation and grammar. Add varied human listening, graded reading, and conversation with fluent speakers alongside portal practice.
          </p>
        </div>
      </div>
    </>
  );
}

export function WordWorkshop({
  solved,
  onSolve,
  supportLang,
  showLatin,
  showCyrillic,
  speak,
}: LearningProps) {
  const [tab, setTab] = useState<'forge' | 'affixes' | 'bridges'>('forge');
  const [targetIndex, setTargetIndex] = useState(0);
  const [bridgeFilter, setBridgeFilter] = useState<string>('all');

  const target = forgeTargets[targetIndex];
  const filteredBridges = bridgeCards.filter(
    (card) => bridgeFilter === 'all' || card.category === bridgeFilter,
  );

  const categoryLabel: Record<string, string> = {
    'pie-cognate': 'PIE sister cognate',
    'cultural-areal-loanword': 'Cultural and areal loanword',
    'false-friend': 'False friend',
  };

  return (
    <>
      <div className="workshop-intro">
        <span className="situation-icon orange">
          <Hammer size={27} />
        </span>
        <div>
          <h2>
            Words have families. <em>Not just look-alikes.</em>
          </h2>
          <p>
            <SupportCopy text={enrichmentDisclaimer} supportLang={supportLang} />
          </p>
        </div>
      </div>

      <div className="workshop-tabs" role="group" aria-label="Word workshop sections">
        {(
          [
            ['forge', 'Word forge and patterns'],
            ['affixes', 'Affix field guide'],
            ['bridges', 'Hindi, Russian, and English bridges'],
          ] as const
        ).map(([id, title]) => (
          <button
            className={tab === id ? 'selected' : ''}
            aria-pressed={tab === id}
            key={id}
            onClick={() => setTab(id)}
          >
            {title}
          </button>
        ))}
      </div>

      {tab === 'forge' && (
        <>
          <div className="morphology-primer">
            <div>
              <span>01</span>
              <h3>Oblique shift</h3>
              <p>
                <b>कमरा → कमरे में</b>
                <br />
                Same word in a new grammatical form triggered by a postposition.
              </p>
            </div>
            <div>
              <span>02</span>
              <h3>Derivation</h3>
              <p>
                <b>पढ़- → पढ़ाई</b>
                <br />
                Adding a suffix creates a related noun or causative verb stem.
              </p>
            </div>
            <div>
              <span>03</span>
              <h3>Ergative alignment</h3>
              <p>
                <b>मैं + ने → मैंने</b>
                <br />
                Transitive perfective subjects merge cleanly with ने.
              </p>
            </div>
          </div>

          <section className="forge">
            <div className="forge-heading">
              <span className="situation-icon orange">
                <Hammer size={23} />
              </span>
              <div>
                <span className="eyebrow muted">CURATED WORD FORGE</span>
                <h3>Choose verified pieces. Build real Hindi.</h3>
              </div>
            </div>
            <label className="forge-select">
              Target expression
              <select
                aria-label="Choose a curated Hindi target"
                value={targetIndex}
                onChange={(e) => setTargetIndex(Number(e.target.value))}
              >
                {forgeTargets.map((item, i) => (
                  <option key={item.id} value={i}>
                    {supportLang === 'ru' ? item.ru : item.en}
                  </option>
                ))}
              </select>
            </label>
            <ForgeRound
              key={target.id}
              target={target}
              solved={solved}
              onSolve={onSolve}
              supportLang={supportLang}
              showLatin={showLatin}
              showCyrillic={showCyrillic}
              speak={speak}
            />
          </section>

          <div className="scope-note">
            <Layers3 size={22} />
            <div>
              <h3>Curated targets only, never arbitrary tile mixing.</h3>
              <p>
                Only verified real Hindi phrases and words are accepted; distractor tiles show common learner traps without implying invalid combinations exist.
              </p>
            </div>
          </div>
        </>
      )}

      {tab === 'affixes' && (
        <>
          <p className="scope-inline">
            Patterns help you recognise real Hindi forms. Always check noun gender and unmarked exceptions rather than applying endings blindly.
          </p>
          <div className="affix-grid">
            {affixes.map((affix) => (
              <article className="affix-card" key={affix.part}>
                <span className="eyebrow muted">{affix.type}</span>
                <h2 lang="hi">{affix.part}</h2>
                <h3>{affix.meaning}</h3>
                <p className="affix-example" lang="hi">
                  {affix.example}
                </p>
                <p>{affix.caution}</p>
              </article>
            ))}
          </div>
        </>
      )}

      {tab === 'bridges' && (
        <>
          <div className="etymology-warning">
            <span className="hindi-symbol" lang="hi">
              अ
            </span>
            <div>
              <h3>Shared ancestry is not borrowing.</h3>
              <p>
                Hindi and Russian belong to distant sister branches of Proto-Indo-European: Russian is not descended from Sanskrit or Hindi. Separate inherited sister cognates (नाम / имя / name), areal or Sanskrit cultural borrowings (योग / йога, बाज़ार / базар), and deceptive false friends (मामा vs мама).
              </p>
            </div>
          </div>
          <div className="filter-buttons bridge-filters">
            {[
              ['all', 'All bridges'],
              ['pie-cognate', 'PIE sister cognates'],
              ['cultural-areal-loanword', 'Cultural and areal loanwords'],
              ['false-friend', 'False friends'],
            ].map(([val, label]) => (
              <button
                key={val}
                className={bridgeFilter === val ? 'active' : ''}
                aria-pressed={bridgeFilter === val}
                onClick={() => setBridgeFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="bridge-grid">
            {filteredBridges.map((bridge) => (
              <article className="bridge-card" key={bridge.id}>
                <span
                  className={`bridge-label ${
                    bridge.category === 'false-friend' ? 'false-friend' : ''
                  }`}
                >
                  {categoryLabel[bridge.category]}
                </span>
                <div className="bridge-word">
                  <h2 lang="hi">{bridge.hi}</h2>
                  <button
                    className="icon-btn"
                    onClick={() => speak(bridge.hi)}
                    aria-label={`Hear bridge word ${bridge.hi}`}
                  >
                    <Volume2 size={17} />
                  </button>
                </div>
                <ReadingAids
                  latinApprox={bridge.latinApprox}
                  cyrillicApprox={bridge.cyrillicApprox}
                  showLatin={showLatin}
                  showCyrillic={showCyrillic}
                />
                <h3>
                  <span lang="ru">{bridge.ru}</span> · {bridge.en}
                </h3>
                <p>
                  <SupportCopy text={bridge.note} supportLang={supportLang} />
                </p>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  );
}

function ForgeRound({
  target,
  solved,
  onSolve,
  supportLang,
  showLatin,
  showCyrillic,
  speak,
}: {
  target: ForgeTarget;
} & LearningProps) {
  const [tiles] = useState(() =>
    shuffled(
      [...target.componentTiles, ...target.distractorTiles].map((text, index) => ({
        text,
        id: index,
      })),
    ),
  );
  const [chosen, setChosen] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);

  const selectedTexts = chosen.map((id) => tiles.find((tile) => tile.id === id)!.text);
  const assembledSpaced = selectedTexts.join(' ');
  const assembledJoined = selectedTexts.join('');
  const correct =
    assembledSpaced === target.targetHi || assembledJoined === target.targetHi;

  return (
    <div className="forge-round">
      <p>
        Build:{' '}
        <strong>
          <SupportCopy text={{ en: target.en, ru: target.ru }} supportLang={supportLang} />
        </strong>
      </p>
      <div className="assembly" aria-label="Your assembled Hindi target">
        <span lang="hi">
          {selectedTexts.length ? selectedTexts.join(' + ') : 'Your Hindi build will grow here…'}
        </span>
        <button
          className="icon-btn"
          disabled={!chosen.length || checked}
          aria-label="Remove last piece"
          onClick={() => setChosen(chosen.slice(0, -1))}
        >
          <ArrowLeft size={17} />
        </button>
      </div>
      <div className="letter-tiles">
        {tiles.map((tile) => (
          <button
            key={tile.id}
            disabled={chosen.includes(tile.id) || checked}
            onClick={() => setChosen([...chosen, tile.id])}
            lang="hi"
          >
            {tile.text}
          </button>
        ))}
      </div>
      <div className="forge-actions">
        <button
          className="btn btn-primary"
          disabled={!chosen.length || checked}
          onClick={() => {
            setChecked(true);
            if (correct) onSolve(target.id);
          }}
        >
          Check my build
          <Check size={16} />
        </button>
        <button
          className="text-button"
          onClick={() => {
            setChosen([]);
            setChecked(false);
          }}
        >
          <RotateCcw size={14} />
          Reset tiles
        </button>
      </div>
      {checked && (
        <div
          className={`answer-feedback ${correct ? 'correct-feedback' : 'incorrect-feedback'}`}
          role="status"
        >
          <strong>
            {correct ? 'Built accurately (10 XP earned once).' : 'Not this combination. Compare the pieces.'}
          </strong>
          <p lang="hi">
            {target.componentTiles.join(' + ')} → {target.targetHi}
          </p>
          <ReadingAids
            latinApprox={target.latinApprox}
            cyrillicApprox={target.cyrillicApprox}
            showLatin={showLatin}
            showCyrillic={showCyrillic}
          />
          <p>
            <SupportCopy text={target.explanation} supportLang={supportLang} />
          </p>
          <button className="text-button" onClick={() => speak(target.targetHi)}>
            <Volume2 size={14} />
            Hear the phrase
          </button>
        </div>
      )}
      <p className="scope-inline">
        {solved.includes(target.id)
          ? 'Build cleared · 10 XP already collected. Repeat any time for practice.'
          : '10 XP for this unique build. Distractor tiles are not needed.'}
      </p>
    </div>
  );
}

const gameDescriptions = [
  {
    id: 'meaning',
    icon: Sparkles,
    title: 'Meaning trail',
    text: 'Follow Devanagari words to their English and Russian meanings with topic and class filters.',
  },
  {
    id: 'sort',
    icon: Layers3,
    title: 'Word-class orchard',
    text: 'Noun, verb, adjective, or adverb? Balanced across classes without single-class topic clues.',
  },
  {
    id: 'build',
    icon: Hammer,
    title: 'Pattern detective',
    text: 'Solve cross-level oblique, causative, ergative ने, and inflection puzzles.',
  },
] as const;

export function Games({
  level,
  solved,
  onSolve,
  supportLang,
  speak,
}: LearningProps & { level: CefrLevel }) {
  const [mode, setMode] = useState<GameMode>('meaning');
  const [pos, setPos] = useState('all');
  const [topic, setTopic] = useState('all');
  const [deck, setDeck] = useState<GameQuestion[] | null>(null);
  const [round, setRound] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);

  const pool = vocabularyGamePool(mode === 'sort' ? 'sort' : 'meaning', { level, pos, topic });
  const sortable = canSort(pool);

  function start() {
    const questions: GameQuestion[] =
      mode === 'build'
        ? shuffled(morphologyQuestions)
            .slice(0, 10)
            .map((q) => ({ ...q }))
        : mode === 'sort'
          ? sortingRound(pool)
          : shuffled(pool)
              .slice(0, 10)
              .map((word) => meaningQuestion(word, Math.random, supportLang));
    setDeck(questions);
    setRound(0);
    setAnswered(false);
    setScore(0);
    setCombo(0);
    setBest(0);
  }

  const xp = xpFor(solved);

  return (
    <>
      <div className="game-dashboard">
        <div>
          <span className="eyebrow">
            <Trophy size={15} /> YOUR LEARNING GARDEN
          </span>
          <h2>
            {xp.toLocaleString()} <span>XP</span>
          </h2>
          <p>
            Chapter {Math.floor(xp / 200) + 1} · {solved.length} unique challenges solved
          </p>
        </div>
        <div className="xp-growth">
          <div className="progress-track">
            <span style={{ width: `${(xp % 200) / 2}%` }} />
          </div>
          <small>{200 - (xp % 200)} XP to your next garden chapter</small>
          <span>No timers. No lives lost. Every mistake teaches.</span>
        </div>
      </div>

      {!deck ? (
        <>
          <div className="game-cards">
            {gameDescriptions.map((game) => (
              <button
                className={`game-card ${mode === game.id ? 'selected' : ''}`}
                aria-pressed={mode === game.id}
                key={game.id}
                onClick={() => setMode(game.id)}
              >
                <game.icon size={28} strokeWidth={1.4} />
                <h3>{game.title}</h3>
                <p>{game.text}</p>
                <span>
                  {mode === game.id ? 'Selected' : 'Choose this game'}
                  <ArrowRight size={15} />
                </span>
              </button>
            ))}
          </div>

          <section className="game-config">
            <div>
              <span className="eyebrow muted">
                {mode === 'build'
                  ? 'CROSS-LEVEL MORPHOLOGY PUZZLES'
                  : `${level} VOCABULARY PRACTICE`}
              </span>
              <h3>{gameDescriptions.find((game) => game.id === mode)!.title}</h3>
            </div>

            {mode === 'meaning' && (
              <div className="game-filters">
                <label>
                  Word class
                  <select value={pos} onChange={(e) => setPos(e.target.value)}>
                    <option value="all">All four classes</option>
                    {gameParts.map((part) => (
                      <option key={part} value={part}>
                        {posLabels[part]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Topic
                  <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                    <option value="all">All topics</option>
                    {[
                      ...new Set(
                        allWords
                          .filter(
                            (word) =>
                              word.level === level && gameParts.some((part) => part === word.pos),
                          )
                          .map((word) => word.topic),
                      ),
                    ].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}

            {mode === 'sort' && (
              <p className="scope-inline">
                Word-class orchard deliberately removes class and topic filters and mixes balanced classes from the full {level} bank so topics never give away the answer.
              </p>
            )}

            <p className="scope-inline">
              {mode === 'build'
                ? `${morphologyQuestions.length} authored morphology puzzles per round.`
                : `${pool.length} ${level} entries match. Up to 10 chosen per round.`}
            </p>

            {mode === 'sort' && !sortable ? (
              <p className="due-empty" role="status">
                This level needs at least two published word classes before sorting practice is available.
              </p>
            ) : (
              mode !== 'build' &&
              !pool.length && (
                <p className="due-empty">
                  No words match this combination. Change the class or topic.
                </p>
              )
            )}

            <button
              className="btn btn-primary"
              disabled={mode === 'sort' ? !sortable : mode !== 'build' && !pool.length}
              onClick={start}
            >
              Plant a new round
              <Sprout size={17} />
            </button>
          </section>
        </>
      ) : round < deck.length ? (
        <section className="game-round">
          <div className="round-top">
            <button className="text-button" onClick={() => setDeck(null)}>
              <ArrowLeft size={15} />
              Leave round
            </button>
            <span>
              {round + 1} / {deck.length}
            </span>
            <span>
              <Sparkles size={14} />
              {combo} in a row
            </span>
          </div>
          <div className="progress-track">
            <span style={{ width: `${(round / deck.length) * 100}%` }} />
          </div>
          <QuizCard
            key={`${round}-${deck[round].id}`}
            question={deck[round]}
            supportLang={supportLang}
            speak={speak}
            onAnswer={(correct) => {
              setAnswered(true);
              if (correct) {
                onSolve(deck[round].id);
                setScore(score + 1);
                setCombo(combo + 1);
                setBest(Math.max(best, combo + 1));
              } else {
                setCombo(0);
              }
            }}
          />
          <button
            className="btn btn-primary next-round"
            disabled={!answered}
            onClick={() => {
              setRound(round + 1);
              setAnswered(false);
            }}
          >
            {round + 1 === deck.length ? 'See my garden grow' : 'Next connection'}
            <ArrowRight size={16} />
          </button>
        </section>
      ) : (
        <section className="round-complete">
          <span className="practice-symbol">
            <Sprout size={38} />
          </span>
          <span className="eyebrow muted">EFFORT IS HOW A GARDEN GROWS</span>
          <h2>
            {score} / {deck.length} connections made.
          </h2>
          <p>
            Best run: {best} correct in a row. Review the explanations whenever a pattern surprises you.
            <br />
            XP rewards unique solved challenges once, never repeated clicks or speed.
          </p>
          <button className="btn btn-primary" onClick={() => setDeck(null)}>
            Choose my next adventure
            <ArrowRight size={16} />
          </button>
        </section>
      )}

      <section className="badge-section">
        <div className="section-title">
          <div>
            <span className="eyebrow muted">MILESTONES, NOT MEASURES OF FLUENCY</span>
            <h2>A few things to feel good about.</h2>
          </div>
        </div>
        <div className="badges">
          {badgesFor(solved).map((badge) => (
            <div className={`badge ${badge.earned ? 'earned' : ''}`} key={badge.title}>
              <Award size={28} strokeWidth={1.4} />
              <h3>{badge.title}</h3>
              <p>{badge.detail}</p>
              <small>{badge.earned ? 'Earned' : 'Growing toward it'}</small>
            </div>
          ))}
        </div>
      </section>

      <p className="scope-inline">
        10 XP per unique solved check or Word Forge target; games never alter spaced-recall intervals or daily-ritual completion.
      </p>
    </>
  );
}
