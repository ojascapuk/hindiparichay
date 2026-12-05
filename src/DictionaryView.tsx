import { useEffect, useMemo, useRef, useState, type Ref } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Plus,
  Search,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { ReadingAids, SupportCopy } from './BilingualText.js';
import { posLabels, type RawVocabularyEntry } from './data.js';
import { loadDictionary, type DictionaryData } from './dictionary.js';
import type { SupportLang } from './text.js';
import './dictionary.css';

const DEVANAGARI_INITIALS = [
  'अ', 'आ', 'उ', 'ए', 'क', 'ख', 'ग', 'च', 'छ', 'ज', 'ठ', 'ट', 'त', 'थ',
  'द', 'ध', 'न', 'प', 'फ', 'ब', 'भ', 'म', 'य', 'र', 'ल', 'व', 'श', 'स', 'ह',
];
const PAGE_SIZE = 40;
const NUMBER = new Intl.NumberFormat('en');

type LoadState = { status: 'loading' | 'error' } | { status: 'ready'; data: DictionaryData };
type Filters = { query: string; initial: string; part: string; level: string };
const ALL_ENTRIES: Filters = { query: '', initial: '', part: '', level: '' };

function searchKey(text: string) {
  return text.normalize('NFC').toLowerCase().trim();
}

function indexEntries(entries: RawVocabularyEntry[]) {
  return entries.map((entry) => ({
    entry,
    initial: entry.devanagari.normalize('NFC').charAt(0),
    word: searchKey(entry.devanagari),
    fullText: searchKey(
      [
        entry.devanagari,
        entry.latinApprox,
        entry.cyrillicApprox,
        entry.en,
        entry.ru,
        entry.topic,
        entry.wordClass,
        entry.example.hi,
        entry.example.en,
        entry.example.ru,
      ].join(' '),
    ),
  }));
}

function filterEntries(index: ReturnType<typeof indexEntries>, filters: Filters) {
  const query = searchKey(filters.query);
  const tokens = query ? query.split(/\s+/) : [];
  const matches = index.filter(
    ({ entry, initial, fullText }) =>
      (!filters.initial || initial === filters.initial) &&
      (!filters.part || entry.wordClass === filters.part) &&
      (!filters.level || entry.level === filters.level) &&
      tokens.every((token) => fullText.includes(token)),
  );
  if (query) {
    const rank = ({ entry, word }: (typeof index)[number]) => {
      if (word === query) return 0;
      if (
        searchKey(entry.en) === query ||
        searchKey(entry.ru) === query ||
        word.startsWith(query)
      ) {
        return 1;
      }
      if (searchKey(entry.en).includes(query) || searchKey(entry.ru).includes(query)) return 2;
      return 3;
    };
    matches.sort((a, b) => rank(a) - rank(b));
  }
  return matches.map(({ entry }) => entry);
}

type SpeechControls = {
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
  onStop: () => void;
  queuedIds: string[];
  onToggleQueue: (id: string) => void;
};

export function DictionaryView(props: SpeechControls) {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let mounted = true;
    loadDictionary().then(
      (data) => {
        if (mounted) setLoad({ status: 'ready', data });
      },
      () => {
        if (mounted) setLoad({ status: 'error' });
      },
    );
    return () => {
      mounted = false;
    };
  }, [attempt]);

  return (
    <section className="book-dictionary" aria-labelledby="book-dictionary-title">
      <header className="dictionary-header">
        <div className="dictionary-header-copy">
          <h1 id="book-dictionary-title">Hindi Dictionary (English and Russian)</h1>
        </div>
        {load.status === 'ready' && (
          <div className="dictionary-totals">
            <strong>{NUMBER.format(load.data.entries.length)}</strong>
            <span>indexed senses</span>
          </div>
        )}
      </header>
      {load.status === 'loading' && (
        <p className="dictionary-state" role="status">
          Loading dictionary entries on demand…
        </p>
      )}
      {load.status === 'error' && (
        <div className="dictionary-state">
          <p role="alert">Dictionary entries could not be loaded.</p>
          <button
            type="button"
            className="dictionary-button"
            onClick={() => {
              setLoad({ status: 'loading' });
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      )}
      {load.status === 'ready' && <DictionaryBrowser data={load.data} {...props} />}
    </section>
  );
}

function DictionaryBrowser({ data, ...controls }: SpeechControls & { data: DictionaryData }) {
  const entries = data.entries;
  const [filters, setFilters] = useState(ALL_ENTRIES);
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const resultsList = useRef<HTMLUListElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const [selection, setSelection] = useState(0);

  const index = useMemo(() => indexEntries(entries), [entries]);
  const initials = useMemo(() => new Set(index.map((item) => item.initial)), [index]);
  const parts = useMemo(() => [...new Set(entries.map((entry) => entry.wordClass))].sort(), [entries]);
  const matches = useMemo(() => filterEntries(index, filters), [index, filters]);
  const pageCount = Math.ceil(matches.length / PAGE_SIZE);
  const first = page * PAGE_SIZE;
  const results = matches.slice(first, first + PAGE_SIZE);
  const selected = results.find((entry) => entry.id === selectedId) ?? results[0];

  useEffect(() => {
    if (selection === 0) return;
    detailHeading.current?.focus({ preventScroll: true });
    detailHeading.current?.scrollIntoView({ block: 'nearest' });
  }, [selection]);

  function changeFilters(next: Filters) {
    controls.onStop();
    setFilters(next);
    setPage(0);
    if (resultsList.current) resultsList.current.scrollTop = 0;
  }

  function changePage(next: number) {
    controls.onStop();
    setPage(next);
    if (resultsList.current) resultsList.current.scrollTop = 0;
    if (next === 0 || next === pageCount - 1) resultsHeading.current?.focus();
  }

  function openEntry(entry: RawVocabularyEntry) {
    controls.onStop();
    setSelectedId(entry.id);
    setSelection((value) => value + 1);
  }

  function returnToResults() {
    const currentButton = resultsList.current?.querySelector<HTMLButtonElement>('[aria-current="true"]');
    (currentButton ?? resultsHeading.current)?.focus();
  }

  return (
    <>
      <section className="dictionary-controls" aria-label="Vocabulary search and filters">
        <div className="dictionary-filters">
          <div className="dictionary-search-filter">
            <label htmlFor="dictionary-query">Search Devanagari, Latin, Cyrillic, English, or Russian</label>
            <div className="dictionary-search">
              <Search size={18} aria-hidden="true" />
              <input
                id="dictionary-query"
                ref={searchInput}
                value={filters.query}
                type="search"
                placeholder="पानी, paanii, пани, water, вода…"
                onChange={(event) => changeFilters({ ...filters, query: event.target.value })}
              />
              {filters.query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    changeFilters({ ...filters, query: '' });
                    searchInput.current?.focus();
                  }}
                >
                  <X size={17} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <div>
            <label htmlFor="dictionary-part">Word class</label>
            <select
              id="dictionary-part"
              value={filters.part}
              onChange={(event) => changeFilters({ ...filters, part: event.target.value })}
            >
              <option value="">All word classes</option>
              {parts.map((part) => (
                <option key={part} value={part}>
                  {posLabels[part]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="dictionary-level">Level</label>
            <select
              id="dictionary-level"
              value={filters.level}
              onChange={(event) => changeFilters({ ...filters, level: event.target.value })}
            >
              <option value="">All levels</option>
              <option value="A1">A1</option>
              <option value="A2">A2</option>
            </select>
          </div>
        </div>

        <fieldset className="dictionary-alphabet">
          <legend>Browse by initial Devanagari letter</legend>
          <div>
            <button
              type="button"
              aria-pressed={filters.initial === ''}
              onClick={() => changeFilters({ ...filters, initial: '' })}
            >
              All
            </button>
            {DEVANAGARI_INITIALS.map((letter) => (
              <button
                key={letter}
                type="button"
                lang="hi"
                disabled={!initials.has(letter)}
                aria-pressed={filters.initial === letter}
                onClick={() => changeFilters({ ...filters, initial: letter })}
              >
                {letter}
              </button>
            ))}
          </div>
        </fieldset>
      </section>

      <div className="dictionary-layout">
        <section className="dictionary-results" aria-labelledby="dictionary-results-title">
          <header className="dictionary-results-header">
            <h2 id="dictionary-results-title" ref={resultsHeading} tabIndex={-1}>
              Entries
            </h2>
            <span role="status">
              {NUMBER.format(matches.length)} {matches.length === 1 ? 'match' : 'matches'}
            </span>
          </header>
          {selected && (
            <a
              className="dictionary-jump"
              href="#dictionary-entry-title"
              onClick={(event) => {
                event.preventDefault();
                detailHeading.current?.focus();
                detailHeading.current?.scrollIntoView({ block: 'nearest' });
              }}
            >
              Current entry <span lang="hi">{selected.devanagari}</span>
              <ArrowDown size={14} aria-hidden="true" />
            </a>
          )}
          {results.length > 0 ? (
            <>
              {pageCount > 1 && (
                <nav className="dictionary-pagination" aria-label="Vocabulary result pages">
                  <button
                    type="button"
                    className="dictionary-button"
                    disabled={page === 0}
                    aria-label="Previous results page"
                    onClick={() => changePage(page - 1)}
                  >
                    <ChevronRight size={17} style={{ transform: 'rotate(180deg)' }} aria-hidden="true" />
                  </button>
                  <span role="status">
                    {NUMBER.format(first + 1)}–{NUMBER.format(first + results.length)} of{' '}
                    {NUMBER.format(matches.length)}
                  </span>
                  <button
                    type="button"
                    className="dictionary-button"
                    disabled={page + 1 >= pageCount}
                    aria-label="Next results page"
                    onClick={() => changePage(page + 1)}
                  >
                    <ChevronRight size={17} aria-hidden="true" />
                  </button>
                </nav>
              )}
              <ul className="dictionary-result-list" ref={resultsList}>
                {results.map((entry) => (
                  <li key={entry.id}>
                    <button
                      type="button"
                      aria-current={entry.id === selected?.id ? 'true' : undefined}
                      onClick={() => openEntry(entry)}
                    >
                      <span className="dictionary-result-word" lang="hi">
                        {entry.devanagari}
                      </span>
                      <span className="dictionary-result-gloss">
                        <SupportCopy
                          text={{ en: entry.en, ru: entry.ru }}
                          supportLang={controls.supportLang}
                        />
                      </span>
                      <ChevronRight size={15} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="dictionary-no-results">
              <p>No entries match your search.</p>
              <button
                type="button"
                className="dictionary-button"
                onClick={() => {
                  changeFilters(ALL_ENTRIES);
                  searchInput.current?.focus();
                }}
              >
                Clear search and filters
              </button>
            </div>
          )}
        </section>

        {selected && (
          <DictionaryDetail
            key={selected.id}
            entry={selected}
            homographIds={data.homographGroups[selected.devanagari] ?? []}
            allEntries={entries}
            headingRef={detailHeading}
            onBack={returnToResults}
            onSelectEntry={openEntry}
            {...controls}
          />
        )}
      </div>

      <details className="dictionary-book-notes">
        <summary>How to read Hindi grammar labels</summary>
        <ul>
          <li>
            <strong>पुल्लिंग / स्त्रीलिंग</strong> — masculine / feminine noun gender (including exceptions like पानी and दही).
          </li>
          <li>
            <strong>Oblique singular / plural</strong> — forms triggered before any postposition (कमरा → कमरे में, किताबें → किताबों में).
          </li>
          <li>
            <strong>Homograph senses</strong> — identical Devanagari spellings like कल, पर, सोना, and आम remain distinct entries.
          </li>
        </ul>
      </details>
    </>
  );
}

function DictionaryDetail({
  entry,
  homographIds,
  allEntries,
  headingRef,
  onBack,
  onSelectEntry,
  supportLang,
  showLatin,
  showCyrillic,
  speak,
  onStop,
  queuedIds,
  onToggleQueue,
}: SpeechControls & {
  entry: RawVocabularyEntry;
  homographIds: string[];
  allEntries: RawVocabularyEntry[];
  headingRef: Ref<HTMLHeadingElement>;
  onBack: () => void;
  onSelectEntry: (entry: RawVocabularyEntry) => void;
}) {
  const [practice, setPractice] = useState(entry.example.hi);
  const speakable = /[\u0900-\u097F]/u.test(practice);
  const inSrsQueue = queuedIds.includes(entry.id);
  const siblingHomographs = homographIds
    .filter((id) => id !== entry.id)
    .map((id) => allEntries.find((e) => e.id === id))
    .filter((e): e is RawVocabularyEntry => Boolean(e));

  return (
    <article className="dictionary-detail" aria-labelledby="dictionary-entry-title">
      <header className="dictionary-entry-heading">
        <div className="dictionary-entry-meta">
          <span>
            {entry.level} · {posLabels[entry.wordClass]} · {entry.stratum}
          </span>
          <button type="button" className="dictionary-back" onClick={onBack}>
            Back to entries <ArrowUp size={14} aria-hidden="true" />
          </button>
        </div>
        <h2 id="dictionary-entry-title" ref={headingRef} tabIndex={-1} lang="hi">
          {entry.devanagari}
        </h2>
        <p className="dictionary-grammar">
          {[entry.gender, entry.phonologyTags.join(', ')].filter(Boolean).join(' · ')}
        </p>
        <p className="dictionary-definition">
          <SupportCopy text={{ en: entry.en, ru: entry.ru }} supportLang={supportLang} />
        </p>
        {entry.inflection && (
          <p className="dictionary-note">
            Oblique sg.: <strong lang="hi">{entry.inflection.obliqueSingular}</strong> · Direct pl.:{' '}
            <strong lang="hi">{entry.inflection.pluralDirect}</strong> · Oblique pl.:{' '}
            <strong lang="hi">{entry.inflection.pluralOblique}</strong>
          </p>
        )}
        <div className="dictionary-speech-actions" style={{ marginTop: 10 }}>
          <button
            type="button"
            className={`dictionary-button ${inSrsQueue ? '' : 'dictionary-button-primary'}`}
            onClick={() => onToggleQueue(entry.id)}
          >
            {inSrsQueue ? <Check size={16} /> : <Plus size={16} />}
            {inSrsQueue ? 'Added to spaced review' : 'Add to spaced review'}
          </button>
        </div>
      </header>

      <section className="dictionary-detail-section" aria-labelledby="dictionary-pronunciation-title">
        <h3 id="dictionary-pronunciation-title">Pronunciation and reading aids</h3>
        <div className="dictionary-pronunciation">
          <div className="dictionary-pronunciation-copy">
            <ReadingAids
              latinApprox={entry.latinApprox}
              cyrillicApprox={entry.cyrillicApprox}
              showLatin={showLatin}
              showCyrillic={showCyrillic}
            />
            <span className="dictionary-label">
              Approximate reading aids (Devanagari remains authoritative)
            </span>
          </div>
          <div className="dictionary-speech-actions">
            <button
              type="button"
              className="dictionary-button dictionary-button-primary"
              onClick={() => speak(entry.devanagari)}
            >
              <Volume2 size={17} aria-hidden="true" /> Hear word
            </button>
            <button type="button" className="dictionary-button" onClick={onStop}>
              <Square size={14} aria-hidden="true" /> Stop audio
            </button>
          </div>
        </div>
      </section>

      <section className="dictionary-detail-section" aria-labelledby="dictionary-practice-title">
        <h3 id="dictionary-practice-title">Listen to a sentence</h3>
        <p className="dictionary-example-translation">
          <SupportCopy
            text={{ en: entry.example.en, ru: entry.example.ru }}
            supportLang={supportLang}
          />
        </p>
        <label className="dictionary-label" htmlFor="dictionary-practice-text">
          Hindi sentence (editable before playback)
        </label>
        <textarea
          id="dictionary-practice-text"
          lang="hi"
          rows={2}
          value={practice}
          onChange={(event) => setPractice(event.target.value)}
        />
        <button
          type="button"
          className="dictionary-button dictionary-button-primary"
          disabled={!speakable}
          onClick={() => speak(practice.trim())}
        >
          <Volume2 size={17} aria-hidden="true" /> Hear sentence
        </button>
      </section>

      {siblingHomographs.length > 0 && (
        <section className="dictionary-detail-section" aria-labelledby="dictionary-related-title">
          <h3 id="dictionary-related-title">Distinct homograph senses</h3>
          <ul className="dictionary-related">
            {siblingHomographs.map((sib) => (
              <li key={sib.id}>
                <button
                  type="button"
                  className="dictionary-button"
                  onClick={() => onSelectEntry(sib)}
                >
                  <span lang="hi">{sib.devanagari}</span> ({sib.en} · {sib.ru})
                  <ChevronRight size={13} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
