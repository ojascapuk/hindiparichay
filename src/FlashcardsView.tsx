import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Layers3, RotateCcw, Search, Volume2, X } from 'lucide-react';
import { ReadingAids, SupportCopy } from './BilingualText.js';
import {
  buildFlashcardQueue,
  filterFlashcards,
  flashcardById,
  flashcards,
  isFlashcardLevel,
  rateCardSession,
  startCardSession,
  type CardFilter,
  type CardSession,
  type Flashcard,
  type FlashcardLevel,
} from './flashcards.js';
import type { CefrLevel } from './levels.js';
import { schedule, type Progress } from './progress.js';
import type { SupportLang } from './text.js';
import './flashcards.css';

type Props = {
  level: CefrLevel;
  onLevel: (level: CefrLevel) => void;
  progress: Progress;
  onRate: (id: string, remembered: boolean) => void;
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
  onStop: () => void;
  now: number;
};

export function FlashcardsView(props: Props) {
  if (!isFlashcardLevel(props.level)) {
    return (
      <section className="fc-setup">
        <Layers3 size={32} />
        <h2>Start with A1 or A2.</h2>
        <p>Flashcard decks are ready for the words and concepts published in A1 and A2.</p>
        <div className="fc-actions">
          {(['A1', 'A2'] as const).map((level) => (
            <button
              className="btn btn-primary"
              key={level}
              onClick={() => props.onLevel(level)}
            >
              Open {level} flashcards
              <ArrowRight size={17} />
            </button>
          ))}
        </div>
      </section>
    );
  }
  return <LevelFlashcards key={props.level} {...props} level={props.level} />;
}

export function FlashcardFace({
  card,
  direction,
  revealed,
  supportLang,
  showLatin,
  showCyrillic,
  speak,
}: {
  card: Flashcard;
  direction: 'hi-support' | 'support-hi';
  revealed: boolean;
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [card.id, revealed]);

  const productionMode = card.kind === 'word' && direction === 'support-hi';

  return (
    <article className={`fc-card ${revealed ? 'fc-revealed' : ''}`} aria-labelledby="fc-prompt">
      <div className="fc-card-meta">
        <span>
          {card.kind === 'word' ? 'WORD' : 'CONCEPT'} · {card.level}
        </span>
        <span>{card.origin}</span>
      </div>
      <p className="fc-topic">{card.topic}</p>
      <h2 id="fc-prompt" ref={heading} tabIndex={-1} lang={productionMode ? undefined : 'hi'}>
        {productionMode ? (
          <SupportCopy text={card.prompt} supportLang={supportLang} />
        ) : card.kind === 'word' ? (
          card.hindi
        ) : (
          <SupportCopy text={card.prompt} supportLang={supportLang} />
        )}
      </h2>

      {!productionMode && card.kind === 'word' && (
        <ReadingAids
          latinApprox={card.latinApprox}
          cyrillicApprox={card.cyrillicApprox}
          showLatin={showLatin}
          showCyrillic={showCyrillic}
        />
      )}

      {!revealed && (
        <p className="fc-hint">
          {card.kind === 'word'
            ? productionMode
              ? 'Say or write the Hindi word before revealing Devanagari and audio.'
              : 'Recall the meaning aloud before revealing the answer.'
            : 'Explain the pattern in your own words. Try a Hindi example.'}
        </p>
      )}

      {card.hindi && (!productionMode || revealed) && (
        <button className="text-button" onClick={() => speak(card.hindi!)}>
          <Volume2 size={17} />
          Hear Hindi
        </button>
      )}

      {revealed && (
        <div className="fc-answer" aria-label="Card answer">
          <span className="eyebrow muted">COMPARE YOUR ANSWER</span>
          {productionMode && card.hindi && (
            <>
              <p className="fc-russian" lang="hi">
                {card.hindi}
              </p>
              <ReadingAids
                latinApprox={card.latinApprox}
                cyrillicApprox={card.cyrillicApprox}
                showLatin={showLatin}
                showCyrillic={showCyrillic}
              />
            </>
          )}
          {card.answer.map((paragraph, index) => (
            <p key={index}>
              <SupportCopy text={paragraph} supportLang={supportLang} />
            </p>
          ))}
          {card.examples.length > 0 && (
            <div className="fc-examples">
              <h3>In use</h3>
              {card.examples.map((example, index) => (
                <div key={index}>
                  <p lang="hi">{example.hi}</p>
                  <ReadingAids
                    latinApprox={example.latinApprox}
                    cyrillicApprox={example.cyrillicApprox}
                    showLatin={showLatin}
                    showCyrillic={showCyrillic}
                  />
                  <p>
                    <SupportCopy
                      text={{ en: example.en, ru: example.ru }}
                      supportLang={supportLang}
                    />
                  </p>
                  <button className="text-button" onClick={() => speak(example.hi)}>
                    <Volume2 size={15} />
                    Hear example
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function LevelFlashcards({
  level,
  onLevel,
  progress,
  onRate,
  supportLang,
  showLatin,
  showCyrillic,
  speak,
  onStop,
  now,
}: Props & { level: FlashcardLevel }) {
  const [kind, setKind] = useState<CardFilter['kind']>('all');
  const [status, setStatus] = useState<CardFilter['status']>('all');
  const [topic, setTopic] = useState('all');
  const [query, setQuery] = useState('');
  const [size, setSize] = useState('20');
  const [direction, setDirection] = useState<'hi-support' | 'support-hi'>('hi-support');
  const [session, setSession] = useState<CardSession | null>(null);
  const [revealed, setRevealed] = useState(false);
  const ratingLock = useRef(false);

  const reviews = progress.flashcards ?? {};
  const levelCards = flashcards.filter((card) => card.level === level);
  const words = levelCards.filter((card) => card.kind === 'word').length;
  const due = levelCards.filter((card) => reviews[card.id]?.due <= now).length;
  const studied = levelCards.filter((card) => reviews[card.id]).length;
  const available = filterFlashcards(level, { kind, status, topic, query }, reviews, now);
  const topics = [
    ...new Set(
      levelCards
        .filter((card) => kind === 'all' || card.kind === kind)
        .map((card) => card.topic),
    ),
  ].sort();
  const current = session ? flashcardById.get(session.queue[session.index]) : undefined;

  useEffect(() => {
    ratingLock.current = false;
  }, [session?.index]);

  const stopRef = useRef(onStop);
  stopRef.current = onStop;
  useEffect(() => () => stopRef.current(), []);

  function start() {
    onStop();
    setRevealed(false);
    ratingLock.current = false;
    const limit = size === 'all' ? available.length : Number(size);
    setSession(startCardSession(buildFlashcardQueue(available, reviews, limit, now)));
  }

  function rate(remembered: boolean) {
    if (!revealed || !session || !current || ratingLock.current) return;
    ratingLock.current = true;
    onStop();
    onRate(current.id, remembered);
    setSession(rateCardSession(session, remembered));
    setRevealed(false);
  }

  function finish() {
    onStop();
    setSession(null);
    setRevealed(false);
  }

  return (
    <div className="flashcards-workspace">
      <header className="fc-heading">
        <div>
          <span className="eyebrow muted">
            {level} FLASHCARDS · A LITTLE RECALL, EVERY DAY
          </span>
          <h1>
            Words become familiar.
            <br />
            <em>Patterns become yours.</em>
          </h1>
        </div>
        <div className="segmented" role="group" aria-label="Flashcard level">
          {(['A1', 'A2'] as const).map((item) => (
            <button
              key={item}
              aria-pressed={level === item}
              className={level === item ? 'selected' : ''}
              onClick={() => {
                onStop();
                onLevel(item);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </header>

      {!session ? (
        <>
          <div className="fc-overview">
            <div>
              <strong>{words}</strong>
              <span>word and expression cards</span>
            </div>
            <div>
              <strong>{levelCards.length - words}</strong>
              <span>concept cards</span>
            </div>
            <div>
              <strong>{due}</strong>
              <span>due for review</span>
            </div>
            <div>
              <strong>
                {studied}
                <small> / {levelCards.length}</small>
              </strong>
              <span>cards reviewed</span>
            </div>
          </div>

          <section className="fc-setup" aria-label="Build a flashcard session">
            <div className="fc-setup-title">
              <Layers3 size={27} />
              <div>
                <h3>Build your practice</h3>
                <p>Recall first. Reveal the answer. Choose whether to revisit it.</p>
              </div>
            </div>

            <div className="fc-decks" role="group" aria-label="Flashcard deck">
              {(
                [
                  ['all', 'Mix it up', 'Words and concepts together'],
                  ['word', 'Words', 'Meanings and distinct homograph senses'],
                  ['concept', 'Concepts', 'Patterns, rules, and unit summaries'],
                ] as const
              ).map(([id, title, detail]) => (
                <button
                  key={id}
                  aria-pressed={kind === id}
                  className={kind === id ? 'selected' : ''}
                  onClick={() => {
                    setKind(id);
                    setTopic('all');
                  }}
                >
                  <strong>{title}</strong>
                  <span>{detail}</span>
                </button>
              ))}
            </div>

            <div className="fc-filters">
              <label>
                Review
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CardFilter['status'])}
                >
                  <option value="all">All cards · due and new first</option>
                  <option value="new">Not reviewed yet</option>
                  <option value="due">Due now</option>
                </select>
              </label>
              <label>
                Topic
                <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                  <option value="all">All {level} topics</option>
                  {topics.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label>
                Session size
                <select value={size} onChange={(e) => setSize(e.target.value)}>
                  {['10', '20', '50', 'all'].map((value) => (
                    <option key={value} value={value}>
                      {value === 'all' ? 'All matching cards' : `${value} cards`}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Word direction
                <select
                  disabled={kind === 'concept'}
                  value={direction}
                  onChange={(e) => setDirection(e.target.value as typeof direction)}
                >
                  <option value="hi-support">Hindi → English and Russian</option>
                  <option value="support-hi">English and Russian → Hindi</option>
                </select>
              </label>
            </div>

            <label className="search-field">
              <Search size={17} />
              <input
                aria-label="Search flashcards"
                placeholder="Search Devanagari, Latin, Cyrillic, English, or Russian…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>

            <div className="fc-start">
              <p role="status">{available.length} matching cards</p>
              <button
                className="btn btn-primary"
                disabled={!available.length}
                onClick={start}
              >
                Start{' '}
                {Math.min(
                  size === 'all' ? available.length : Number(size),
                  available.length,
                )}{' '}
                cards
                <ArrowRight size={18} />
              </button>
            </div>

            {!available.length && (
              <div className="fc-empty">
                <h3>
                  {status === 'due'
                    ? 'No matching cards are due.'
                    : 'No cards match these filters.'}
                </h3>
                <p>
                  {status === 'due'
                    ? 'You can explore new cards or practise the whole deck.'
                    : 'Try another topic or clear your search.'}
                </p>
                <button
                  className="text-button"
                  onClick={() => {
                    setStatus('all');
                    setTopic('all');
                    setQuery('');
                  }}
                >
                  Show all in this deck
                </button>
              </div>
            )}
          </section>

          <p className="scope-inline">
            Includes all published {level} vocabulary senses and grammar concepts, keeping homographs such as <span lang="hi">कल</span>, <span lang="hi">पर</span>, <span lang="hi">सोना</span>, and <span lang="hi">आम</span> separate. Remembered cards follow 1 → 3 → 7 day intervals; Again schedules a retry within the session and 1 minute after repeated misses.
          </p>
        </>
      ) : current ? (
        <section className="fc-session" aria-label="Flashcard session">
          <div className="fc-session-bar">
            <span role="status">
              Review {session.index + 1} of {session.queue.length}
            </span>
            <button className="text-button" onClick={finish}>
              <X size={17} />
              End session
            </button>
          </div>
          <progress
            value={session.index}
            max={session.queue.length}
            aria-label="Session progress"
          />
          <FlashcardFace
            card={current}
            direction={direction}
            revealed={revealed}
            supportLang={supportLang}
            showLatin={showLatin}
            showCyrillic={showCyrillic}
            speak={speak}
          />
          {!revealed ? (
            <button className="btn btn-primary fc-reveal" onClick={() => setRevealed(true)}>
              Reveal answer
              <ArrowRight size={18} />
            </button>
          ) : (
            <div className="fc-ratings">
              <button className="btn btn-outline" onClick={() => rate(false)}>
                <RotateCcw size={18} />
                <span>
                  Again
                  <small>
                    {session.repeated.includes(current.id)
                      ? 'Due again in 1 minute'
                      : 'One more try this session'}
                  </small>
                </span>
              </button>
              <button className="btn btn-primary" onClick={() => rate(true)}>
                <Check size={18} />
                <span>
                  Remembered
                  <small>
                    Review in {schedule(reviews[current.id], true, now).interval} day(s)
                  </small>
                </span>
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="fc-setup fc-complete" role="status">
          <Check size={36} />
          <h2>A little more familiar.</h2>
          <p>
            You reviewed {Object.keys(session.results).length} different cards and recalled{' '}
            {Object.values(session.results).filter(Boolean).length} on your last attempt.
          </p>
          <p>Your next reviews are scheduled. Cards you missed stay in practice.</p>
          <button className="btn btn-primary" onClick={finish}>
            <ArrowLeft size={18} />
            Choose another session
          </button>
        </section>
      )}
    </div>
  );
}
