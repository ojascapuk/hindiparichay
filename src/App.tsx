import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookOpen,
  Check,
  CheckCheck,
  ChevronRight,
  CircleHelp,
  Clock3,
  Coffee,
  Compass,
  Flame,
  Globe2,
  GraduationCap,
  Hammer,
  Heart,
  Home,
  Languages,
  Library,
  Lightbulb,
  Map,
  Menu,
  MessageCircle,
  Moon,
  Network,
  Pause,
  Play,
  RotateCcw,
  Search,
  Settings2,
  ShoppingBag,
  Sparkles,
  Sun,
  TrainFront,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { credit, shuffled } from './academy.js';
import { Course, Games, LearningBanner, WordWorkshop } from './Academy.js';
import { ReadingAids, SupportCopy } from './BilingualText.js';
import { moduleFor } from './curriculum.js';
import { LevelPicker, ModuleOverview, PlannedModule } from './Curriculum.js';
import {
  allWords,
  course,
  lessons,
  posLabels,
  routine,
  type Lesson,
  type Word,
} from './data.js';
import { DictionaryView } from './DictionaryView.js';
import { FlashcardsView } from './FlashcardsView.js';
import { GrammarAtlas } from './GrammarAtlasView.js';
import { LanguageRelations } from './LanguageGraph.js';
import type { CefrLevel } from './levels.js';
import {
  defaultPreferences,
  parsePreferences,
  preferencesKey,
  readingFonts,
  type Preferences,
} from './preferences.js';
import { LearningPreferences, PlaybackStatus } from './Preferences.js';
import {
  dayKey,
  dueWords,
  emptyProgress,
  getStreak,
  parseProgress,
  schedule,
  storageKey,
  type Progress,
} from './progress.js';
import { SkillsWorkspace } from './SkillsWorkspace.js';
import { HindiSpeechPlayer, type Playback } from './speech.js';
import type { SupportLang } from './text.js';

type View =
  | 'flashcards'
  | 'dictionary'
  | 'grammar'
  | 'skills'
  | 'map'
  | 'modules'
  | 'plan'
  | 'lab'
  | 'words'
  | 'practice'
  | 'guide'
  | 'course'
  | 'roots'
  | 'games';
type Theme = 'light' | 'dark';

const icons = {
  hello: MessageCircle,
  cafe: Coffee,
  city: Compass,
  shop: ShoppingBag,
  home: Home,
  time: Clock3,
  travel: TrainFront,
  health: Heart,
  story: BookOpen,
  plans: Sparkles,
  stay: Home,
  repair: Languages,
};

const navItems: { id: View; label: string; icon: typeof Map }[] = [
  { id: 'plan', label: 'My daily plan', icon: Compass },
  { id: 'modules', label: 'Curriculum modules', icon: GraduationCap },
  { id: 'skills', label: 'Five-skill study path', icon: Library },
  { id: 'grammar', label: 'Grammar atlas', icon: Globe2 },
  { id: 'dictionary', label: 'Dictionary', icon: BookOpen },
  { id: 'map', label: 'Language connections', icon: Network },
  { id: 'lab', label: 'Conversation lab', icon: MessageCircle },
  { id: 'course', label: 'Course units', icon: BookOpen },
  { id: 'roots', label: 'Word workshop', icon: Hammer },
  { id: 'games', label: 'Vocabulary garden', icon: Trophy },
  { id: 'words', label: 'Word collection', icon: BookOpen },
  { id: 'flashcards', label: 'Flashcards', icon: BookOpen },
  { id: 'practice', label: 'Recall and review', icon: AudioLines },
];

function load() {
  let theme: Theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  try {
    const savedTheme = localStorage.getItem('hindiparichay-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') theme = savedTheme;
    return { progress: parseProgress(localStorage.getItem(storageKey)), theme, error: '' };
  } catch (error) {
    return {
      progress: emptyProgress(),
      theme,
      error: `Could not load saved progress. ${
        error instanceof Error ? error.message : 'Browser storage is unavailable.'
      } Your existing data has not been overwritten.`,
    };
  }
}

function loadPreferences() {
  try {
    return { value: parsePreferences(localStorage.getItem(preferencesKey)), error: '' };
  } catch (error) {
    return {
      value: { ...defaultPreferences },
      error: `Could not load reading/audio settings. ${
        error instanceof Error ? error.message : 'Browser storage is unavailable.'
      } Saved settings have not been overwritten.`,
    };
  }
}

export default function App() {
  const [initial] = useState(load);
  const [initialPreferences] = useState(loadPreferences);
  const [preferences, setPreferences] = useState(initialPreferences.value);
  const [preferencesError, setPreferencesError] = useState(initialPreferences.error);
  const [canSavePreferences, setCanSavePreferences] = useState(!initialPreferences.error);
  const [playback, setPlayback] = useState<Playback | null>(null);
  const speechPlayer = useRef<HindiSpeechPlayer | null>(null);
  const [progress, setProgress] = useState(initial.progress);
  const [theme, setTheme] = useState<Theme>(initial.theme);
  const [storageError, setStorageError] = useState(initial.error);
  const [canSave, setCanSave] = useState(!initial.error);
  const [view, setView] = useState<View>('modules');
  const [level, setLevel] = useState<CefrLevel>('A1');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const prevSettingsOpen = useRef(false);
  const [courseUnit, setCourseUnit] = useState<string | undefined>();
  const [selectedId, setSelectedId] = useState('lesson:a1-01-first-connections');
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState('');
  const [now, setNow] = useState(Date.now());
  const [remaining, setRemaining] = useState(30 * 60);
  const [running, setRunning] = useState(false);
  const deadline = useRef(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const module = moduleFor(level);
  const selected =
    module.conversations.find((l) => l.id === selectedId) ?? module.conversations[0];
  const today = dayKey(new Date(now));
  const todayTasks = progress.days[today] ?? [];
  const due = dueWords(progress, now);
  const learned = module.reviewWords.filter(
    (word) => (progress.reviews[word.id]?.successes ?? 0) >= 3,
  ).length;
  const nextLesson =
    module.conversations.find((l) => !progress.completed.includes(l.id)) ??
    module.conversations[0];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#131b1a' : '#f5f5f0');
  }, [theme]);

  useEffect(() => {
    const style = document.documentElement.style;
    style.setProperty('--reading-font', readingFonts[preferences.font].family);
    style.setProperty('--reading-size', `${preferences.size}px`);
    style.setProperty(
      '--reading-leading',
      preferences.lineHeight === 'golden' ? '1.61803398875' : '2',
    );
    if (!canSavePreferences) return;
    try {
      localStorage.setItem(preferencesKey, JSON.stringify(preferences));
    } catch (error) {
      setPreferencesError(
        `Reading/audio changes are only saved in this tab. ${
          error instanceof Error ? error.message : 'Browser storage is unavailable.'
        }`,
      );
      setCanSavePreferences(false);
    }
  }, [preferences, canSavePreferences]);

  useEffect(() => {
    if (!canSave) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
      localStorage.setItem('hindiparichay-theme', theme);
    } catch (error) {
      setStorageError(
        `Changes are only saved in this tab. ${
          error instanceof Error ? error.message : 'Browser storage is unavailable.'
        }`,
      );
      setCanSave(false);
    }
  }, [progress, theme, canSave]);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds === 0) {
        setRunning(false);
        setNotice(
          'Your 30-minute focus session is complete. Tick the rituals you actually finished in My daily plan.',
        );
      }
    };
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const player = new HindiSpeechPlayer(speechSynthesis, setPlayback, setNotice);
    speechPlayer.current = player;
    const update = () => setVoices(speechSynthesis.getVoices());
    update();
    speechSynthesis.addEventListener('voiceschanged', update);
    return () => {
      speechSynthesis.removeEventListener('voiceschanged', update);
      player.stop();
      speechPlayer.current = null;
    };
  }, []);

  useEffect(() => {
    speechPlayer.current?.stop();
  }, [preferences.rate, preferences.speechMode, view, selectedId, level]);

  useEffect(() => {
    if (prevSettingsOpen.current && !settingsOpen) {
      settingsButton.current?.focus();
    }
    prevSettingsOpen.current = settingsOpen;
  }, [settingsOpen]);

  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(''), 9000);
    return () => clearTimeout(timeout);
  }, [notice]);

  function navigate(next: View) {
    setView(next);
    setCourseUnit(undefined);
    setMobileNav(false);
    speechPlayer.current?.stop();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function chooseLevel(next: CefrLevel) {
    setLevel(next);
    setSelectedId(moduleFor(next).conversations[0]?.id ?? '');
    setCourseUnit(undefined);
    setMobileNav(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function openLesson(id: string) {
    const lesson = lessons.find((item) => item.id === id);
    if (!lesson) {
      setNotice(`Conversation not found: ${id}`);
      return;
    }
    setLevel(lesson.level);
    setSelectedId(id);
    navigate('lab');
  }

  function openCourseUnit(id: string) {
    const unit = course.find((item) => item.id === id);
    if (!unit) {
      setNotice(`Course unit not found: ${id}`);
      return;
    }
    chooseLevel(unit.level);
    navigate('course');
    setCourseUnit(id);
  }

  function speak(text: string) {
    const voice = voices.find((v) => /^hi(?:[-_]|$)/i.test(v.lang));
    if (!('speechSynthesis' in window) || !voice) {
      setNotice(
        'No Hindi (hi-IN) voice is available in this browser. Install a Hindi text-to-speech voice in your system settings and reload; English and Russian voices are never used as silent fallbacks.',
      );
      return;
    }
    speechPlayer.current?.play(text, voice, preferences.rate, preferences.speechMode);
  }

  function changePreferences(next: Preferences) {
    setPreferences(next);
  }

  function toggleTask(index: number) {
    const key = dayKey();
    setNow(Date.now());
    setProgress((p) => {
      const tasks = p.days[key] ?? [];
      return {
        ...p,
        days: {
          ...p.days,
          [key]: tasks.includes(index)
            ? tasks.filter((i) => i !== index)
            : [...tasks, index],
        },
      };
    });
  }

  function toggleCompleted() {
    setProgress((p) => ({
      ...p,
      completed: p.completed.includes(selectedId)
        ? p.completed.filter((id) => id !== selectedId)
        : [...p.completed, selectedId],
    }));
  }

  function solve(id: string) {
    setProgress((p) => ({ ...p, solved: credit(p.solved, id) }));
  }

  function toggleDictionaryQueue(id: string) {
    setProgress((p) => {
      const current = p.dictionaryQueue ?? [];
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
      return { ...p, dictionaryQueue: next };
    });
  }

  const minutes = `${Math.floor(remaining / 60)}`.padStart(2, '0');
  const seconds = `${remaining % 60}`.padStart(2, '0');

  return (
    <div className="app-shell">
      {mobileNav && (
        <button
          className="nav-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileNav(false)}
        />
      )}

      <aside className={`sidebar ${mobileNav ? 'is-open' : ''}`}>
        <div className="sidebar-header">
          <button
            className="brand"
            onClick={() => navigate('modules')}
            aria-label="परिचय home"
          >
            <span className="brand-mark" lang="hi">
              प
            </span>
            <span>
              <strong lang="hi">
                परिचय<span className="brand-dot">.</span>
              </strong>
              <small>HINDI, CONNECTED.</small>
            </span>
          </button>
          <LevelPicker level={level} onChange={chooseLevel} />
        </div>

        <div className="sidebar-scroll">
          <p className="nav-label">YOUR LEARNING SPACE</p>
          <nav aria-label="Main navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                className={`nav-item ${view === item.id ? 'active' : ''}`}
                onClick={() => navigate(item.id)}
                aria-current={view === item.id ? 'page' : undefined}
              >
                <item.icon size={19} strokeWidth={1.7} />
                <span>{item.label}</span>
                {item.id === 'practice' &&
                  due.filter((word) => word.level === level).length > 0 && (
                    <span className="nav-count">
                      {due.filter((word) => word.level === level).length}
                    </span>
                  )}
              </button>
            ))}
          </nav>

          <button
            className="nav-item settings-trigger"
            onClick={() => {
              setMobileNav(false);
              setSettingsOpen(true);
            }}
            aria-haspopup="dialog"
          >
            <Settings2 size={19} />
            Reading and audio
            {preferencesError && <span aria-label="Settings need attention">!</span>}
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="focus-card">
            <div className="eyebrow">
              <span className="live-dot" /> A LITTLE, EVERY DAY
            </div>
            <div className="timer-row">
              <span className="timer" role="timer" aria-label="Focus time remaining">
                {minutes}:{seconds}
              </span>
              <button
                className="icon-btn timer-control"
                aria-label={running ? 'Pause focus timer' : 'Start focus timer'}
                disabled={remaining === 0}
                onClick={() => {
                  if (!running) deadline.current = Date.now() + remaining * 1000;
                  else
                    setRemaining(
                      Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)),
                    );
                  setRunning(!running);
                }}
              >
                {running ? <Pause size={17} /> : <Play size={17} />}
              </button>
              <button
                className="icon-btn"
                aria-label="Reset focus timer"
                onClick={() => {
                  setRunning(false);
                  setRemaining(1800);
                }}
              >
                <RotateCcw size={15} />
              </button>
            </div>
            <small>30 minutes, at your own pace.</small>
          </div>
          <button
            className={`nav-item ${view === 'guide' ? 'active' : ''}`}
            onClick={() => navigate('guide')}
          >
            <CircleHelp size={18} />
            The method and learning plan
          </button>
          <div className="sidebar-footer">
            <span>Made for connection</span>
            <span className="tiny-flower">✳</span>
          </div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-btn mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobileNav(true)}
            >
              <Menu size={21} />
            </button>
            <span>My workspace</span>
            <ChevronRight size={14} />
            <strong>{navItems.find((n) => n.id === view)?.label ?? 'The method'}</strong>
          </div>

          <div className="top-actions">
            <label className="support-lang-picker">
              <span>Support</span>
              <select
                aria-label="Support language"
                value={preferences.supportLang}
                onChange={(e) =>
                  changePreferences({
                    ...preferences,
                    supportLang: e.target.value as SupportLang,
                  })
                }
              >
                <option value="both">English and Russian</option>
                <option value="en">English</option>
                <option value="ru">Russian</option>
              </select>
            </label>
            <span className="streak">
              <Flame size={17} />
              {getStreak(progress.days, new Date(now))} day streak
            </span>
            <button
              ref={settingsButton}
              className="icon-btn"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open reading and audio settings"
              aria-haspopup="dialog"
            >
              <Settings2 size={20} />
            </button>
            <span className="top-divider" />
            <button
              className="icon-btn theme-toggle"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
            </button>
            <span className="top-avatar">You</span>
          </div>
        </header>

        {storageError && (
          <div className="storage-error" role="alert">
            <span>{storageError} Learning remains available in memory.</span>
            <button
              onClick={() => {
                setProgress(emptyProgress());
                setStorageError('');
                setCanSave(true);
              }}
            >
              Start fresh and retry saving
            </button>
          </div>
        )}

        <div className="page-content">
          {view !== 'modules' && view !== 'dictionary' && view !== 'flashcards' && (
            <div className="page-heading">
              <div>
                <div className="eyebrow muted">
                  <span className="green-dash" /> YOUR WORDS. YOUR WORLD.
                </div>
                <h1>
                  {view === 'grammar' ? (
                    <>
                      One language. <em>A world of connections.</em>
                    </>
                  ) : view === 'skills' ? (
                    <>
                      A clear path. <em>Real language skills.</em>
                    </>
                  ) : view === 'map' ? (
                    <>
                      See the structure.
                      <br />
                      <em>Make the connection.</em>
                    </>
                  ) : view === 'plan' ? (
                    <>
                      A little progress, <em>every day.</em>
                    </>
                  ) : view === 'lab' ? (
                    <>
                      Less memorising. <em>More talking.</em>
                    </>
                  ) : view === 'words' ? (
                    <>
                      Words with <em>somewhere to go.</em>
                    </>
                  ) : view === 'practice' ? (
                    <>
                      Make it stick. <em>Say it aloud.</em>
                    </>
                  ) : view === 'course' ? (
                    <>
                      Find the patterns. <em>Use the language.</em>
                    </>
                  ) : view === 'roots' ? (
                    <>
                      Small roots. <em>Growing possibilities.</em>
                    </>
                  ) : view === 'games' ? (
                    <>
                      Plant a word. <em>Grow a conversation.</em>
                    </>
                  ) : (
                    <>
                      A thoughtful path to <em>real Hindi.</em>
                    </>
                  )}
                </h1>
                <p>
                  {view === 'grammar'
                    ? 'Explore Hindi grammar across eight areas from script and phonology down to individual patterns and examples.'
                    : view === 'skills'
                      ? 'Build confidence across all five CEFR skills with English and Russian support.'
                      : view === 'map'
                        ? 'Explore causative triads, oblique postposition triggers, agreement chains, and root families.'
                        : view === 'plan'
                          ? '30 minutes. Four small rituals. One conversation closer.'
                          : view === 'lab'
                            ? 'A safe place to listen, shadow, toggle reading aids, and role-play in Devanagari.'
                            : view === 'words'
                              ? `Vocabulary in your ${level} module, keeping distinct homograph senses separate.`
                              : view === 'practice'
                                ? `Retrieve and review ${level} words before revealing Devanagari or translations.`
                                : view === 'course'
                                  ? `${level} structures, examples, five-skill tasks, and interactive checks.`
                                  : view === 'roots'
                                    ? 'Cross-level enrichment: real word families, curated Word Forge, and sourced Hindi–Russian–English bridges.'
                                    : view === 'games'
                                      ? 'Untimed meaning practice, balanced word-class sorting, and morphology puzzles.'
                                      : '24 complete A1 and A2 foundation units for Modern Standard Hindi taught through English and Russian.'}
                </p>
              </div>
              <span className="level-pill">
                <span />{' '}
                {view === 'grammar'
                  ? 'CROSS-LEVEL REFERENCE'
                  : view === 'roots'
                    ? 'CROSS-LEVEL ENRICHMENT'
                    : `${level} · ${module.title}`}
              </span>
            </div>
          )}

          {view === 'modules' && (
            <ModuleOverview
              level={level}
              onChange={chooseLevel}
              onCourse={() => navigate('course')}
              onSkills={() => navigate('skills')}
              supportLang={preferences.supportLang}
              showLatin={preferences.showLatin}
              showCyrillic={preferences.showCyrillic}
              speak={speak}
            />
          )}

          {view === 'dictionary' && (
            <DictionaryView
              supportLang={preferences.supportLang}
              showLatin={preferences.showLatin}
              showCyrillic={preferences.showCyrillic}
              speak={speak}
              onStop={() => speechPlayer.current?.stop()}
              queuedIds={progress.dictionaryQueue ?? []}
              onToggleQueue={toggleDictionaryQueue}
            />
          )}

          {view === 'grammar' && (
            <GrammarAtlas
              supportLang={preferences.supportLang}
              showLatin={preferences.showLatin}
              showCyrillic={preferences.showCyrillic}
              speak={speak}
              onCourse={openCourseUnit}
              onStop={() => speechPlayer.current?.stop()}
            />
          )}

          {view === 'skills' && (
            <SkillsWorkspace
              key={level}
              level={level}
              solved={progress.solved}
              onSolve={solve}
              onCourse={openCourseUnit}
              supportLang={preferences.supportLang}
              showLatin={preferences.showLatin}
              showCyrillic={preferences.showCyrillic}
              speak={speak}
              onStop={() => speechPlayer.current?.stop()}
            />
          )}

          {module.status === 'planned' &&
          view !== 'modules' &&
          view !== 'guide' &&
          view !== 'roots' &&
          view !== 'skills' &&
          view !== 'grammar' &&
          view !== 'dictionary' &&
          view !== 'flashcards' ? (
            <PlannedModule level={level} onChooseLevel={chooseLevel} />
          ) : (
            <>
              {view === 'plan' && nextLesson && (
                <section className="hero">
                  <div className="hero-copy">
                    <span className="eyebrow hero-label">
                      <Sparkles size={14} /> CONVERSATION FIRST, ALWAYS
                    </span>
                    <h2>
                      Don’t just learn Hindi.
                      <br />
                      <em>Find your voice in it.</em>
                    </h2>
                    <p>
                      From a first <span lang="hi">नमस्ते</span> to weekend stories and calm conversation repair. Build your world, one everyday dialogue at a time.
                    </p>
                    <button
                      className="btn btn-cream"
                      onClick={() => openLesson(nextLesson.id)}
                    >
                      {progress.completed.length
                        ? 'Continue your journey'
                        : 'Start with a conversation'}
                      <ArrowRight size={17} />
                    </button>
                    <div className="hero-footnote">
                      <Clock3 size={13} /> 30 min / day <span>·</span> Your pace, not a race
                    </div>
                  </div>
                  <HeroArt />
                  <span className="hero-index">01 — 12 / YOUR NEXT CHAPTER</span>
                </section>
              )}

              {view === 'plan' && (
                <section className="stats-grid" aria-label="Learning progress">
                  <Stat
                    icon={MessageCircle}
                    label={`${level} conversations practised`}
                    value={`${
                      module.conversations.filter((lesson) =>
                        progress.completed.includes(lesson.id),
                      ).length
                    }`}
                    total={`/ ${module.conversations.length}`}
                    caption="Practice evidence, not a proficiency certificate"
                    color="green"
                  />
                  <Stat
                    icon={BookOpen}
                    label={`${level} words in long-term review`}
                    value={`${learned}`}
                    total={`/ ${module.reviewWords.length}`}
                    caption="3 successful recalls · self-rated"
                    color="orange"
                  />
                  <Stat
                    icon={Clock3}
                    label="Today's learning rituals"
                    value={`${new Set(todayTasks).size}`}
                    total="/ 4"
                    caption={
                      todayTasks.length === 4
                        ? 'Your daily practice is complete'
                        : 'A little consistency goes a long way'
                    }
                    color="purple"
                  />
                </section>
              )}

              {(view === 'plan' || view === 'guide') && (
                <LearningBanner
                  onCourse={() => navigate('course')}
                  onRoots={() => navigate('roots')}
                  onGames={() => navigate('games')}
                />
              )}

              {view === 'map' && (
                <LanguageRelations
                  onLessons={() => navigate('course')}
                  key={level}
                  level={level}
                  supportLang={preferences.supportLang}
                  speak={speak}
                  onCourse={openCourseUnit}
                />
              )}

              {view === 'plan' && (
                <>
                  <DailyRoutine tasks={todayTasks} onToggle={toggleTask} />
                  {module.conversations.length > 0 && (
                    <>
                      <div className="section-title">
                        <div>
                          <div className="eyebrow muted">{level} CONVERSATIONS</div>
                          <h2>From practice to your own words.</h2>
                        </div>
                        <span className="subtle-text">
                          One situation at a time · repeat as needed
                        </span>
                      </div>
                      <div className="roadmap">
                        {module.conversations.map((lesson) => {
                          const Icon = icons[lesson.icon as keyof typeof icons] ?? MessageCircle;
                          return (
                            <button
                              className={`roadmap-card ${lesson.color}`}
                              key={lesson.id}
                              onClick={() => openLesson(lesson.id)}
                            >
                              <div className="roadmap-top">
                                <span className="eyebrow">
                                  UNIT {String(lesson.weekNumber).padStart(2, '0')}
                                </span>
                                <span className="level-tag">{lesson.level}</span>
                              </div>
                              <div className={`situation-icon ${lesson.color}`}>
                                <Icon size={22} />
                              </div>
                              <h3>
                                <SupportCopy
                                  text={lesson.title}
                                  supportLang={preferences.supportLang}
                                />
                              </h3>
                              <span className="ru-subtitle" lang="hi">
                                {lesson.hindi}
                              </span>
                              <p>
                                <SupportCopy
                                  text={lesson.goal}
                                  supportLang={preferences.supportLang}
                                />
                              </p>
                              <div className="roadmap-footer">
                                {progress.completed.includes(lesson.id) ? (
                                  <>
                                    <CheckCheck size={16} /> Practised
                                  </>
                                ) : (
                                  <>{lesson.words.length} expressions · 1 conversation</>
                                )}
                                <ArrowRight size={16} />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </>
              )}

              {view === 'lab' &&
                (selected ? (
                  <ConversationLab
                    key={selected.id}
                    lesson={selected}
                    completed={progress.completed.includes(selected.id)}
                    onComplete={toggleCompleted}
                    supportLang={preferences.supportLang}
                    showLatin={preferences.showLatin}
                    showCyrillic={preferences.showCyrillic}
                    speak={speak}
                    onSelect={setSelectedId}
                    onReview={() => navigate('practice')}
                  />
                ) : (
                  <section className="empty-state">
                    <h2>{level} speaking practice</h2>
                    <p>Explore the A1 and A2 foundations first.</p>
                    <button className="btn btn-primary" onClick={() => navigate('course')}>
                      Open course units
                      <ArrowRight size={16} />
                    </button>
                  </section>
                ))}

              {view === 'words' && (
                <WordCollection
                  key={level}
                  level={level}
                  progress={progress}
                  supportLang={preferences.supportLang}
                  showLatin={preferences.showLatin}
                  showCyrillic={preferences.showCyrillic}
                  speak={speak}
                  onOpen={openLesson}
                />
              )}

              {view === 'course' && (
                <Course
                  onStop={() => speechPlayer.current?.stop()}
                  key={`${level}-${courseUnit ?? 'catalog'}`}
                  level={level}
                  initialUnit={courseUnit}
                  solved={progress.solved}
                  onSolve={solve}
                  supportLang={preferences.supportLang}
                  showLatin={preferences.showLatin}
                  showCyrillic={preferences.showCyrillic}
                  speak={speak}
                  onConversation={openLesson}
                />
              )}

              {view === 'roots' && (
                <WordWorkshop
                  solved={progress.solved}
                  onSolve={solve}
                  supportLang={preferences.supportLang}
                  showLatin={preferences.showLatin}
                  showCyrillic={preferences.showCyrillic}
                  speak={speak}
                />
              )}

              {view === 'games' && (
                <Games
                  key={level}
                  level={level}
                  solved={progress.solved}
                  onSolve={solve}
                  supportLang={preferences.supportLang}
                  showLatin={preferences.showLatin}
                  showCyrillic={preferences.showCyrillic}
                  speak={speak}
                />
              )}

              {view === 'flashcards' && (
                <FlashcardsView
                  key={level}
                  level={level}
                  onLevel={chooseLevel}
                  progress={progress}
                  now={now}
                  supportLang={preferences.supportLang}
                  showLatin={preferences.showLatin}
                  showCyrillic={preferences.showCyrillic}
                  speak={speak}
                  onStop={() => speechPlayer.current?.stop()}
                  onRate={(id, remembered) => {
                    setNow(Date.now());
                    setProgress((p) => ({
                      ...p,
                      flashcards: {
                        ...p.flashcards,
                        [id]: schedule(p.flashcards?.[id], remembered),
                      },
                    }));
                  }}
                />
              )}

              {view === 'practice' && (
                <Practice
                  key={level}
                  level={level}
                  progress={progress}
                  selectedId={selectedId}
                  supportLang={preferences.supportLang}
                  showLatin={preferences.showLatin}
                  showCyrillic={preferences.showCyrillic}
                  onRate={(id, remembered) => {
                    setNow(Date.now());
                    setProgress((p) => ({
                      ...p,
                      reviews: {
                        ...p.reviews,
                        [id]: schedule(p.reviews[id], remembered),
                      },
                    }));
                  }}
                  speak={speak}
                />
              )}

              {view === 'guide' && <Guide onStart={() => navigate('plan')} />}
            </>
          )}

          <footer className="page-footer">
            <span>
              <span lang="hi">परिचय</span> means introduction and connection.
            </span>
            <span>A1–C2 portal · A1 and A2 foundations published · B1 to C2 Focused lessons planned</span>
          </footer>
        </div>
      </main>

      <LearningPreferences
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        preferences={preferences}
        onChange={changePreferences}
        playback={playback}
        onStop={() => speechPlayer.current?.stop()}
        onPreview={() => speak('नमस्ते! आप कैसे हैं?')}
        error={preferencesError}
        notice={notice}
        onReset={() => {
          setPreferences({ ...defaultPreferences });
          setPreferencesError('');
          setCanSavePreferences(true);
        }}
      />

      <PlaybackStatus
        playback={playback}
        rate={preferences.rate}
        onStop={() => speechPlayer.current?.stop()}
      />

      {notice && (
        <div className="toast" role="status">
          <CircleHelp size={20} />
          <span>{notice}</span>
          <button
            className="icon-btn"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
          >
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  total,
  caption,
  color,
}: {
  icon: typeof Map;
  label: string;
  value: string;
  total: string;
  caption: string;
  color: string;
}) {
  return (
    <div className="stat">
      <div className={`stat-icon ${color}`}>
        <Icon size={20} strokeWidth={1.6} />
      </div>
      <div>
        <p>{label}</p>
        <strong>
          {value} <span>{total}</span>
        </strong>
        <small>{caption}</small>
      </div>
    </div>
  );
}

function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="orbit orbit-one" />
      <div className="orbit orbit-two" />
      <div className="orbit orbit-three" />
      <svg className="hero-lines" viewBox="0 0 430 280">
        <path d="M215 140L84 71M215 140L343 65M215 140L347 206M215 140L81 212" />
        <circle cx="215" cy="140" r="87" />
      </svg>
      <div className="art-center">
        <span lang="hi">नमस्ते!</span>
        <small>A WORLD STARTS HERE</small>
        <span className="art-spark">✳</span>
      </div>
      <div className="float-word float-one">
        <Coffee size={15} />
        <span lang="hi">एक कप गरम चाय</span>
      </div>
      <div className="float-word float-two">
        <Map size={15} />
        <span lang="hi">बाज़ार कहाँ है?</span>
      </div>
      <div className="float-word float-three">
        <MessageCircle size={15} />
        <span lang="hi">आप कैसे हैं?</span>
      </div>
      <div className="float-word float-four">
        <Sun size={15} />
        <span lang="hi">कल मिलेंगे!</span>
      </div>
      <span className="orbit-dot od-one" />
      <span className="orbit-dot od-two" />
      <span className="orbit-star">✧</span>
    </div>
  );
}

function DailyRoutine({
  tasks,
  onToggle,
  compact = false,
}: {
  tasks: number[];
  onToggle: (index: number) => void;
  compact?: boolean;
}) {
  return (
    <section className={`daily-section ${compact ? 'compact-routine' : ''}`}>
      <div className="section-title">
        <div>
          <div className="eyebrow muted">YOUR DAILY ANCHOR</div>
          <h2>
            30 minutes, well spent<span className="small-dot">.</span>
          </h2>
        </div>
        <span className="routine-badge">
          <Clock3 size={14} />
          {tasks.length}/4 complete today
        </span>
      </div>
      <div className="routine-grid">
        {routine.map((task, index) => (
          <button
            key={task.title}
            className={`routine-card ${tasks.includes(index) ? 'task-done' : ''}`}
            onClick={() => onToggle(index)}
            aria-pressed={tasks.includes(index)}
            aria-label={`${task.title}, ${task.minutes} minutes, ${
              tasks.includes(index) ? 'completed' : 'mark complete'
            }`}
          >
            <div className="routine-card-top">
              <span className="routine-number">
                {tasks.includes(index) ? <Check size={16} /> : `0${index + 1}`}
              </span>
              <span>{task.minutes} MIN</span>
            </div>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            {!compact && <p className="task-detail">{task.detail}</p>}
            <span className="task-action">
              {tasks.includes(index) ? 'Completed · tap to undo' : 'Mark when you’re done'}
              <Check size={13} />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function ConversationLab({
  lesson,
  completed,
  onComplete,
  supportLang,
  showLatin,
  showCyrillic,
  speak,
  onSelect,
  onReview,
}: {
  lesson: Lesson;
  completed: boolean;
  onComplete: () => void;
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
  onSelect: (id: string) => void;
  onReview: () => void;
}) {
  const [showTranslations, setShowTranslations] = useState(true);
  const [tab, setTab] = useState<'dialogue' | 'vocabulary'>('dialogue');
  const [roleplay, setRoleplay] = useState(false);
  const [revealedLines, setRevealedLines] = useState<number[]>([]);

  const conversations = moduleFor(lesson.level).conversations;
  const index = conversations.findIndex((l) => l.id === lesson.id);

  return (
    <>
      <div className="lesson-selector">
        <label htmlFor="lesson-select">Your {lesson.level} situation</label>
        <select
          id="lesson-select"
          value={lesson.id}
          onChange={(e) => onSelect(e.target.value)}
        >
          {conversations.map((l, i) => (
            <option key={l.id} value={l.id}>
              {String(i + 1).padStart(2, '0')} · {l.title.en} ({l.level})
            </option>
          ))}
        </select>
        <span className="level-tag">{lesson.level}</span>
      </div>

      <div className="lab-layout">
        <section className="dialogue-card">
          <div className="dialogue-heading">
            <div>
              <span className="eyebrow muted">
                {lesson.level} · UNIT {String(lesson.weekNumber).padStart(2, '0')} · CONVERSATION{' '}
                {String(index + 1).padStart(2, '0')} / {conversations.length}
              </span>
              <h2>
                <SupportCopy text={lesson.title} supportLang={supportLang} />
              </h2>
              <p lang="hi" className="ru-subtitle">
                {lesson.hindi}
              </p>
            </div>
            <button
              className="icon-btn sound-large"
              onClick={() => speak(lesson.dialogue.map((line) => line.hi).join(' '))}
              aria-label="Listen to full dialogue"
            >
              <Volume2 size={22} />
            </button>
          </div>
          <p className="lesson-goal">
            <SupportCopy text={lesson.goal} supportLang={supportLang} />
          </p>

          <div className="lab-controls">
            <div className="segmented">
              <button
                className={tab === 'dialogue' ? 'selected' : ''}
                onClick={() => setTab('dialogue')}
              >
                Dialogue
              </button>
              <button
                className={tab === 'vocabulary' ? 'selected' : ''}
                onClick={() => setTab('vocabulary')}
              >
                Vocabulary ({lesson.words.length})
              </button>
            </div>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={showTranslations}
                onChange={(e) => setShowTranslations(e.target.checked)}
              />
              Translations
            </label>
          </div>

          {tab === 'dialogue' ? (
            <>
              <div className="roleplay-bar">
                <span>
                  <MessageCircle size={15} />
                  {roleplay
                    ? 'Your turn: say the missing Hindi lines aloud.'
                    : 'Listen → shadow → make it your own.'}
                </span>
                <button
                  className="text-button"
                  aria-pressed={roleplay}
                  onClick={() => {
                    setRoleplay(!roleplay);
                    setRevealedLines([]);
                  }}
                >
                  {roleplay ? 'Exit role-play' : 'Try role-play'}
                  <ArrowRight size={13} />
                </button>
              </div>
              <div className="dialogue-lines">
                {lesson.dialogue.map((line, i) => {
                  const hidden =
                    roleplay && line.role === 'learner' && !revealedLines.includes(i);
                  return (
                    <div
                      key={i}
                      className={`dialogue-line ${line.role === 'learner' ? 'your-line' : ''}`}
                    >
                      <span className="speaker-avatar">
                        {line.role === 'learner' ? 'You' : line.speaker[0]}
                      </span>
                      <div className="speech-bubble">
                        <span className="speaker-name">
                          {line.role === 'learner' ? `${line.speaker} (YOUR TURN)` : line.speaker}
                        </span>
                        {hidden ? (
                          <button
                            className="reveal-line"
                            onClick={() => setRevealedLines([...revealedLines, i])}
                          >
                            Say your Hindi response, then tap to reveal <Sparkles size={14} />
                          </button>
                        ) : (
                          <>
                            <p lang="hi">{line.hi}</p>
                            <ReadingAids
                              latinApprox={line.latinApprox}
                              cyrillicApprox={line.cyrillicApprox}
                              showLatin={showLatin}
                              showCyrillic={showCyrillic}
                            />
                            {showTranslations && (
                              <small>
                                <SupportCopy
                                  text={{ en: line.en, ru: line.ru }}
                                  supportLang={supportLang}
                                />
                              </small>
                            )}
                            {line.grammarCallout && (
                              <small className="dictionary-note">
                                <SupportCopy
                                  text={line.grammarCallout}
                                  supportLang={supportLang}
                                />
                              </small>
                            )}
                          </>
                        )}
                      </div>
                      <button
                        className="icon-btn line-audio"
                        disabled={hidden}
                        aria-label={`Listen to line ${i + 1}`}
                        onClick={() => speak(line.hi)}
                      >
                        <Volume2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="lesson-vocab">
              {lesson.words.map((w) => (
                <WordCard
                  key={w.id}
                  word={w}
                  supportLang={supportLang}
                  showLatin={showLatin}
                  showCyrillic={showCyrillic}
                  speak={speak}
                  showTranslations={showTranslations}
                />
              ))}
            </div>
          )}

          <div className="dialogue-bottom">
            <span>
              <AudioLines size={15} />
              Synthetic browser speech (hi-IN voice required)
            </span>
            <button className="text-button" onClick={onReview}>
              Practise recall
              <ArrowRight size={15} />
            </button>
          </div>
        </section>

        <aside className="lab-notes">
          <div className="note-card">
            <span className="note-icon">
              <Lightbulb size={20} />
            </span>
            <span className="eyebrow muted">NOTICE THE PATTERN</span>
            <h3>
              A little grammar.
              <br />A lot of possibility.
            </h3>
            <p>
              <SupportCopy text={lesson.grammar} supportLang={supportLang} />
            </p>
          </div>
          <div className="note-card hindi-note">
            <span className="hindi-symbol" lang="hi">
              अ
            </span>
            <span className="eyebrow muted">ENGLISH AND RUSSIAN CONTRAST BRIDGE</span>
            <p>
              <SupportCopy text={lesson.bridge} supportLang={supportLang} />
            </p>
            <small>
              Contrast bridges highlight grammar perspective shifts without claiming one-to-one equivalence.
            </small>
          </div>
          <div className="challenge-card">
            <span className="eyebrow">
              <Sparkles size={14} /> MAKE IT YOURS
            </span>
            <h3>
              Close the script.
              <br />
              Open a conversation.
            </h3>
            <p>
              <SupportCopy text={lesson.challenge} supportLang={supportLang} />
            </p>
            <button
              className={`btn ${completed ? 'btn-outline' : 'btn-primary'}`}
              onClick={onComplete}
            >
              {completed ? (
                <>
                  <CheckCheck size={16} />
                  Practised · undo
                </>
              ) : (
                <>
                  <Check size={16} />
                  Mark conversation practised
                </>
              )}
            </button>
            <small>Self-assessed, not a test score.</small>
          </div>
        </aside>
      </div>

      <div className="lesson-navigation">
        <button
          className="btn btn-outline"
          disabled={index === 0}
          onClick={() => onSelect(conversations[index - 1].id)}
        >
          <ArrowLeft size={16} />
          Previous {lesson.level} situation
        </button>
        <span>
          {index + 1} / {conversations.length}
        </span>
        <button
          className="btn btn-outline"
          disabled={index === conversations.length - 1}
          onClick={() => onSelect(conversations[index + 1].id)}
        >
          Next {lesson.level} situation
          <ArrowRight size={16} />
        </button>
      </div>
    </>
  );
}

function WordCard({
  word,
  supportLang,
  showLatin,
  showCyrillic,
  speak,
  showTranslations = true,
}: {
  word: Word;
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
  showTranslations?: boolean;
}) {
  return (
    <article className="word-card">
      <div>
        <h3 lang="hi">{word.hi}</h3>
        <button
          className="icon-btn"
          onClick={() => speak(word.hi)}
          aria-label={`Listen to ${word.hi}`}
        >
          <Volume2 size={16} />
        </button>
      </div>
      <ReadingAids
        latinApprox={word.latinApprox}
        cyrillicApprox={word.cyrillicApprox}
        showLatin={showLatin}
        showCyrillic={showCyrillic}
      />
      {showTranslations && (
        <p>
          <SupportCopy text={{ en: word.en, ru: word.ru }} supportLang={supportLang} />
        </p>
      )}
      {word.example && <span lang="hi">{word.example}</span>}
      {showTranslations && word.translationEn && (
        <small>
          <SupportCopy
            text={{ en: word.translationEn, ru: word.translationRu }}
            supportLang={supportLang}
          />
        </small>
      )}
      {showTranslations && word.note && <small className="dictionary-note">{word.note}</small>}
    </article>
  );
}

function WordCollection({
  level,
  progress,
  supportLang,
  showLatin,
  showCyrillic,
  speak,
  onOpen,
}: {
  level: CefrLevel;
  progress: Progress;
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
  onOpen: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const module = moduleFor(level);
  const [status, setStatus] = useState('all');
  const [context, setContext] = useState('all');
  const [pos, setPos] = useState('all');
  const [topic, setTopic] = useState('all');
  const [limit, setLimit] = useState(60);

  const normalizedQuery = query.normalize('NFC').toLowerCase().trim();
  const words = module.reviewWords.filter(
    (w) =>
      (context === 'all' || w.lessonId === context) &&
      (pos === 'all' || w.pos === pos) &&
      (topic === 'all' || w.topic === topic) &&
      (status === 'all' ||
        (status === 'new'
          ? !progress.reviews[w.id]
          : (progress.reviews[w.id]?.successes ?? 0) >= 3)) &&
      `${w.hi} ${w.latinApprox} ${w.cyrillicApprox} ${w.en} ${w.ru} ${w.example}`
        .normalize('NFC')
        .toLowerCase()
        .includes(normalizedQuery),
  );

  return (
    <>
      <div className="collection-intro">
        <BookOpen size={24} />
        <div>
          <strong>
            {module.reviewWords.length} {level} words and expressions.
          </strong>
          <p>
            Draws on {module.vocabulary.length} curated senses across {module.conversations.length}{' '}
            situations. Identical spellings with distinct meanings (<span lang="hi">कल</span>,{' '}
            <span lang="hi">पर</span>, <span lang="hi">सोना</span>, <span lang="hi">आम</span>) remain separate review entries.
          </p>
        </div>
      </div>

      <div className="collection-filters">
        <label className="search-field">
          <Search size={17} />
          <input
            aria-label="Search vocabulary"
            placeholder="Search Devanagari, Latin, Cyrillic, EN, or RU…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter vocabulary by situation"
          value={context}
          onChange={(e) => setContext(e.target.value)}
        >
          <option value="all">All {level} situations</option>
          {module.conversations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title.en}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter vocabulary by review status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">Any progress</option>
          <option value="new">Not reviewed yet</option>
          <option value="learned">3+ successful recalls</option>
        </select>
        <select
          aria-label="Filter vocabulary by word class"
          value={pos}
          onChange={(e) => setPos(e.target.value)}
        >
          <option value="all">All word classes</option>
          {Object.entries(posLabels).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter vocabulary by topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        >
          <option value="all">All topics</option>
          {[...new Set(module.reviewWords.map((w) => w.topic))].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <p className="results-count">
        {words.length} {words.length === 1 ? 'expression' : 'expressions'} found
      </p>

      {!words.length && (
        <div className="empty-state">
          <Search size={30} />
          <h2>No words found</h2>
          <p>Try a broader search or a different filter.</p>
          <button
            className="btn btn-outline"
            onClick={() => {
              setQuery('');
              setStatus('all');
              setContext('all');
              setPos('all');
              setTopic('all');
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      <div className="collection-grid">
        {words.slice(0, limit).map((w) => (
          <div className="collection-word" key={w.id}>
            <div className="word-context-label">
              <span className="level-tag">
                {w.level} · {posLabels[w.pos]}
              </span>
              <button onClick={() => onOpen(w.lessonId)}>
                <SupportCopy text={w.lessonTitle} supportLang={supportLang} />
                <ChevronRight size={12} />
              </button>
            </div>
            <WordCard
              word={w}
              supportLang={supportLang}
              showLatin={showLatin}
              showCyrillic={showCyrillic}
              speak={speak}
            />
            <span className="word-status">
              {!progress.reviews[w.id]
                ? 'Ready to discover'
                : progress.reviews[w.id].successes >= 3
                  ? '✓ In long-term review'
                  : 'Growing through review'}
            </span>
          </div>
        ))}
      </div>

      {words.length > limit && (
        <div className="load-more">
          <span>
            Showing {limit} of {words.length}
          </span>
          <button className="btn btn-outline" onClick={() => setLimit(limit + 60)}>
            Explore 60 more expressions
            <ArrowDown size={16} />
          </button>
        </div>
      )}
    </>
  );
}

function Practice({
  level,
  progress,
  selectedId,
  supportLang,
  showLatin,
  showCyrillic,
  onRate,
  speak,
}: {
  level: CefrLevel;
  progress: Progress;
  selectedId: string;
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  onRate: (id: string, remembered: boolean) => void;
  speak: (text: string) => void;
}) {
  const module = moduleFor(level);
  const [mode, setMode] = useState<'situation' | 'dictionary' | 'due'>(
    module.conversations.length ? 'situation' : 'dictionary',
  );
  const [lessonId, setLessonId] = useState(selectedId);
  const [topic, setTopic] = useState('all');
  const [pos, setPos] = useState('all');
  const [queue, setQueue] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [recallCount, setRecallCount] = useState(0);
  const [direction, setDirection] = useState<'hi-support' | 'support-hi'>('hi-support');

  const due = dueWords(progress).filter((word) => word.level === level);
  const optedIn = (progress.dictionaryQueue ?? [])
    .map((id) => allWords.find((w) => w.id === id))
    .filter((w): w is Word => Boolean(w && w.level === level));
  const dictionaryBase = optedIn.length ? optedIn : module.reviewWords;
  const dictionaryDeck = dictionaryBase.filter(
    (w) => (topic === 'all' || w.topic === topic) && (pos === 'all' || w.pos === pos),
  );
  const situationDeck = module.reviewWords.filter((word) => word.lessonId === lessonId);
  const candidateCount =
    mode === 'due'
      ? due.length
      : mode === 'dictionary'
        ? Math.min(20, dictionaryDeck.length)
        : situationDeck.length;
  const word = queue ? allWords.find((w) => w.id === queue[index]) : undefined;

  function start() {
    setQueue(
      (mode === 'due'
        ? due
        : mode === 'dictionary'
          ? shuffled(dictionaryDeck).slice(0, 20)
          : situationDeck
      ).map((w) => w.id),
    );
    setIndex(0);
    setRevealed(false);
    setRecallCount(0);
  }

  return (
    <div className="practice-container">
      {!queue ? (
        <section className="practice-setup">
          <span className="practice-symbol">
            <AudioLines size={34} strokeWidth={1.4} />
          </span>
          <div className="eyebrow muted">A SMALL ACT OF REMEMBERING</div>
          <h2>Say it before you see it.</h2>
          <p>
            Recall the meaning aloud. Reveal the answer, then rate honestly.
            <br />A little effort now makes the next conversation easier.
          </p>
          <div className="practice-options">
            <div className="segmented">
              <button
                disabled={!module.conversations.length}
                className={mode === 'situation' ? 'selected' : ''}
                onClick={() => setMode('situation')}
              >
                Situation
              </button>
              <button
                className={mode === 'dictionary' ? 'selected' : ''}
                onClick={() => setMode('dictionary')}
              >
                {optedIn.length ? `Saved dictionary (${optedIn.length})` : 'Level bank'}
              </button>
              <button
                className={mode === 'due' ? 'selected' : ''}
                onClick={() => setMode('due')}
              >
                Due ({due.length})
              </button>
            </div>
            {mode === 'situation' && (
              <label>
                Choose your {level} situation
                <select value={lessonId} onChange={(e) => setLessonId(e.target.value)}>
                  {module.conversations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title.en} · {l.level}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {mode === 'dictionary' && (
              <>
                <label>
                  Vocabulary topic
                  <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                    <option value="all">All topics</option>
                    {[...new Set(dictionaryBase.map((w) => w.topic))].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Vocabulary word class
                  <select value={pos} onChange={(e) => setPos(e.target.value)}>
                    <option value="all">All word classes</option>
                    {Object.entries(posLabels).map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <label>
              Recall direction
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value as 'hi-support' | 'support-hi')}
              >
                <option value="hi-support">Hindi → English and Russian · understand</option>
                <option value="support-hi">English and Russian → Hindi · produce</option>
              </select>
            </label>
          </div>
          {mode === 'due' && !due.length && (
            <p className="due-empty">
              You’re up to date. Practise a situation now, or return when cards are due.
            </p>
          )}
          {mode === 'dictionary' && !candidateCount && (
            <p className="due-empty">
              No entries match those filters. Change the topic, word class, or level.
            </p>
          )}
          <button className="btn btn-primary" disabled={!candidateCount} onClick={start}>
            Start {candidateCount}-card session
            <ArrowRight size={17} />
          </button>
          <small>
            Remembered: review in 1 → 3 → 7 days.
            <br />
            Not yet: due again after 1 minute. Ratings are self-assessed.
          </small>
        </section>
      ) : word ? (
        <section className="recall-session">
          <div className="recall-top">
            <button className="text-button" onClick={() => setQueue(null)}>
              <ArrowLeft size={15} />
              End session
            </button>
            <span>
              {index + 1} / {queue.length}
            </span>
          </div>
          <div className="progress-track">
            <span style={{ width: `${(index / queue.length) * 100}%` }} />
          </div>
          <div className="flashcard">
            <span className="eyebrow muted">
              {direction === 'hi-support'
                ? 'WHAT DOES THIS MEAN?'
                : 'HOW WOULD YOU SAY THIS IN HINDI?'}
            </span>
            <span className="flash-context">
              {word.lessonTitle.en} · {word.level}
            </span>
            <h2 lang={direction === 'hi-support' ? 'hi' : undefined}>
              {direction === 'hi-support' ? (
                word.hi
              ) : (
                <SupportCopy text={{ en: word.en, ru: word.ru }} supportLang={supportLang} />
              )}
            </h2>
            {direction === 'hi-support' && (
              <>
                <ReadingAids
                  latinApprox={word.latinApprox}
                  cyrillicApprox={word.cyrillicApprox}
                  showLatin={showLatin}
                  showCyrillic={showCyrillic}
                />
                <button
                  className="icon-btn sound-large"
                  aria-label="Listen to card"
                  onClick={() => speak(word.hi)}
                >
                  <Volume2 size={22} />
                </button>
              </>
            )}
            {revealed ? (
              <div className="flash-answer" aria-live="polite">
                <h3 lang={direction === 'hi-support' ? undefined : 'hi'}>
                  {direction === 'hi-support' ? (
                    <SupportCopy
                      text={{ en: word.en, ru: word.ru }}
                      supportLang={supportLang}
                    />
                  ) : (
                    word.hi
                  )}
                </h3>
                {direction === 'support-hi' && (
                  <ReadingAids
                    latinApprox={word.latinApprox}
                    cyrillicApprox={word.cyrillicApprox}
                    showLatin={showLatin}
                    showCyrillic={showCyrillic}
                  />
                )}
                {word.example && <p lang="hi">{word.example}</p>}
                {word.translationEn && (
                  <span>
                    <SupportCopy
                      text={{ en: word.translationEn, ru: word.translationRu }}
                      supportLang={supportLang}
                    />
                  </span>
                )}
                {word.note && <p className="dictionary-note">{word.note}</p>}
                <button
                  className="text-button"
                  onClick={() => speak(word.example || word.hi)}
                >
                  <Volume2 size={15} />
                  {word.example ? 'Hear it in context' : 'Hear the word'}
                </button>
              </div>
            ) : (
              <p className="flash-hint">
                Pause. Say your answer out loud.
                <br />
                An imperfect attempt is better than a quick peek.
              </p>
            )}
          </div>
          {!revealed ? (
            <button
              className="btn btn-primary reveal-answer"
              onClick={() => setRevealed(true)}
            >
              Reveal answer
              <ArrowDown size={16} />
            </button>
          ) : (
            <div className="rating-buttons">
              <button
                className="btn btn-outline"
                onClick={() => {
                  onRate(word.id, false);
                  setIndex(index + 1);
                  setRevealed(false);
                }}
              >
                <RotateCcw size={16} />
                Not yet
                <small>Again in 1 minute</small>
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  onRate(word.id, true);
                  setRecallCount(recallCount + 1);
                  setIndex(index + 1);
                  setRevealed(false);
                }}
              >
                <Check size={16} />
                Remembered
                <small>Review in {schedule(progress.reviews[word.id], true).interval} day(s)</small>
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="practice-setup session-complete">
          <span className="practice-symbol">
            <CheckCheck size={38} />
          </span>
          <div className="eyebrow muted">A LITTLE STRONGER THAN BEFORE</div>
          <h2>That’s a connection made.</h2>
          <p>
            You recalled <strong>{recallCount} of {queue.length}</strong> expressions.
            <br />
            The others are scheduled to return. That’s how learning works.
          </p>
          <button className="btn btn-primary" onClick={() => setQueue(null)}>
            Choose another practice
            <ArrowRight size={17} />
          </button>
        </section>
      )}
    </div>
  );
}

function Guide({ onStart }: { onStart: () => void }) {
  return (
    <div className="guide">
      <section className="guide-intro">
        <span className="situation-icon green">
          <GraduationCap size={30} />
        </span>
        <h2>Learn for the life you want to speak.</h2>
        <p>
          Start with real conversations in authoritative Devanagari, supported by English and Russian explanations plus optional approximate reading aids. Spend 30 minutes a day across four calm rituals, six days a week; use day seven to revisit a conversation or rest.
        </p>
        <button className="btn btn-primary" onClick={onStart}>
          Open my learning plan
          <ArrowRight size={16} />
        </button>
      </section>

      <div className="guide-grid">
        <section className="note-card">
          <span className="eyebrow muted">WEEKS 01–06 · A1 FOUNDATIONS</span>
          <h3>Handle simple everyday exchanges.</h3>
          <p>
            Greet politely, order chai, ask directions, shop locally, describe family, and tell clock time. Aim for 30 to 60 second exchanges with support.
          </p>
          <p>
            <strong>Language toolkit:</strong> present copula हूँ/है/हो/हैं, आप/तुम register, simple and compound postpositions, oblique singular, का/के/की, and habitual -ता/-ती/-ते.
          </p>
        </section>
        <section className="note-card">
          <span className="eyebrow muted">WEEKS 07–12 · TOWARD A2</span>
          <h3>Connect ideas and keep talking.</h3>
          <p>
            Navigate train travel, explain symptoms, tell weekend stories, make plans, solve hotel issues, and ask for clarification.
          </p>
          <p>
            <strong>Language toolkit:</strong> progressive रहा/रही/रहे, obligative होना/पड़ना, को experiencer, split-ergative ने, future -गा/-गी/-गे, subjunctive, and -जिए imperatives.
          </p>
        </section>
        <section className="note-card">
          <span className="eyebrow muted">A REPEATABLE WEEK</span>
          <h3>One situation. Many encounters.</h3>
          <ol>
            <li>
              <strong>Day 1:</strong> listen and notice 3 to 5 core expressions.
            </li>
            <li>
              <strong>Day 2:</strong> review; read Devanagari contrasts and shadow audio.
            </li>
            <li>
              <strong>Day 3:</strong> hide translations; play both dialogue roles.
            </li>
            <li>
              <strong>Day 4:</strong> vary details and test English/Russian → Hindi recall.
            </li>
            <li>
              <strong>Day 5:</strong> complete writing and speaking self-review prompts.
            </li>
            <li>
              <strong>Day 6:</strong> connect this situation with an earlier unit.
            </li>
            <li>
              <strong>Day 7:</strong> revisit, reflect, or rest.
            </li>
          </ol>
        </section>
        <section className="note-card">
          <span className="eyebrow muted">DEVANAGARI CONTRASTS AND READING AIDS</span>
          <h3>Let Devanagari lead.</h3>
          <p>
            Devanagari is always authoritative. Latin and Cyrillic reading aids are toggleable approximations. Pay attention to aspirated vs unaspirated stops (क/ख, त/थ), dental vs retroflex consonants (त द न vs ट ड ण, ड़ ढ़), schwa deletion, nasalisation (ँ vs ं), and nukta sounds (क़ ख़ ज़ फ़).
          </p>
        </section>
      </div>

      <section className="scope-note">
        <Globe2 size={24} />
        <div>
          <h3>A clear scope. No inflated promises.</h3>
          <p>
            This is an original trilingual foundation toolkit: 12 conversation units across A1 and A2, {allWords.length} curated vocabulary senses keeping homographs separate, a 5-layer grammar atlas, and 6 reference tables. Completing checks, earning XP, or reviewing flashcards supports learning rather than certifying official CEFR or institutional Hindi proficiency.
          </p>
          <small>
            Progress, notebook drafts, and preferences live strictly in local browser storage with zero accounts, external CDN fonts, microphone uploads, or analytics.
          </small>
        </div>
      </section>
    </div>
  );
}
