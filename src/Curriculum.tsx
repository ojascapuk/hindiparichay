import { ArrowRight, ArrowUpRight, BookOpen, Check, Clock3, MessageCircle, Sprout } from 'lucide-react';
import { StructuralLeapPanel } from './BlueprintResources.js';
import { curriculum, moduleFor } from './curriculum.js';
import type { CefrLevel } from './levels.js';
import { cefrStages } from './skills.js';
import type { SupportLang } from './text.js';

export function LevelPicker({
  level,
  onChange,
}: {
  level: CefrLevel;
  onChange: (level: CefrLevel) => void;
}) {
  return (
    <fieldset className="cefr-picker">
      <legend>Study level</legend>
      <div className="cefr-options">
        {curriculum.map((module) => (
          <label key={module.level} className={level === module.level ? 'selected' : ''}>
            <input
              type="radio"
              name="study-level"
              value={module.level}
              checked={level === module.level}
              onChange={() => onChange(module.level)}
            />
            <span>{module.level}</span>
            <span
              className={`level-availability ${module.status}`}
              aria-label={
                module.status === 'planned'
                  ? 'Focused lessons planned'
                  : module.status === 'developing'
                    ? 'Focused lessons available'
                    : 'Foundation course available'
              }
            />
          </label>
        ))}
      </div>
      <span className="level-picker-note">
        <span className="live-dot" /> A1–C2 modules · coverage varies by level
      </span>
    </fieldset>
  );
}

function ConversationArtwork() {
  return (
    <div className="conversation-art" aria-hidden="true">
      <svg className="conversation-orbits" viewBox="0 0 440 340" fill="none">
        <circle cx="220" cy="170" r="133" />
        <circle cx="220" cy="170" r="96" />
        <path d="M28 236C110 307 337 309 413 98M65 67C169 12 370 99 389 253" strokeDasharray="4 7" />
        <path className="art-spark" d="M345 42v28m-14-14h28M74 265v22m-11-11h22" />
        <circle className="art-dot" cx="99" cy="112" r="5" />
        <circle className="art-dot" cx="340" cy="235" r="5" />
      </svg>
      <span className="art-caption">A NEW WORLD OF CONNECTIONS</span>
      <div className="greeting greeting-hello">
        <span lang="hi">नमस्ते!</span>
        <small>Hello! · Здравствуйте!</small>
        <span className="greeting-dot">✳</span>
      </div>
      <div className="greeting greeting-reply">
        <span lang="hi">आइए, बात करें।</span>
        <small>Let’s talk. · Поговорим.</small>
        <MessageCircle size={22} />
      </div>
      <span className="art-footnote">
        <span /> IT STARTS WITH A CONVERSATION
      </span>
    </div>
  );
}

export function ModuleOverview({
  level,
  onChange,
  onCourse,
  onSkills,
  supportLang,
  showLatin,
  showCyrillic,
  speak,
}: {
  level: CefrLevel;
  onChange: (level: CefrLevel) => void;
  onCourse: () => void;
  onSkills: () => void;
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
}) {
  const available = curriculum.filter((module) => module.status !== 'planned');
  const planned = curriculum.filter((module) => module.status === 'planned');
  const current = moduleFor(level);
  const startingModule = current.status !== 'planned' ? current : available[0];

  function openModule(next: CefrLevel) {
    onChange(next);
    onCourse();
  }

  return (
    <section className="curriculum-overview" aria-label="CEFR curriculum modules">
      <div className="curriculum-intro">
        <span className="eyebrow">THE CURRICULUM</span>
        <span className="curriculum-intro-note">Your pace. English and Russian support.</span>
      </div>

      <section className="journey-hero" aria-labelledby="journey-title">
        <div className="journey-copy">
          <span className="journey-kicker">
            <span /> YOUR WORDS. YOUR WORLD.
          </span>
          <h1 id="journey-title">
            A new language.
            <br />
            <em>A little more you.</em>
          </h1>
          <p>
            From your first <span lang="hi">नमस्ते</span> to stories about your weekend. Build a life in Modern Standard Hindi, one conversation at a time.
          </p>
          <div className="journey-actions">
            {startingModule && (
              <button className="btn journey-cta" onClick={() => openModule(startingModule.level)}>
                Open {startingModule.level} module
                <ArrowUpRight size={19} />
              </button>
            )}
            <span>
              <Clock3 size={15} /> A little, every day
            </span>
          </div>
        </div>
        <ConversationArtwork />
        <div className="journey-bottom">
          <span>
            <span lang="hi">परिचय</span> / introduction, familiarity, connection
          </span>
          <span>SMALL STEPS. REAL CONVERSATIONS.</span>
        </div>
      </section>

      <button className="skills-entry" onClick={onSkills}>
        <BookOpen size={21} />
        <span>
          <strong>Five-skill study path</strong>
          <span>Six CEFR levels · grammar, reading, listening, writing, speaking</span>
        </span>
        <ArrowUpRight size={21} />
      </button>

      <div className="curriculum-section-heading">
        <div>
          <span className="eyebrow">MAKE YOURSELF AT HOME</span>
          <h2>Choose your next chapter.</h2>
        </div>
        <span className="availability-note">
          <span className="live-dot" /> {available.length} foundation modules ready to explore
        </span>
      </div>

      <div className="module-grid">
        {available.map((module, index) => (
          <article
            className={`module-card module-${module.level.toLowerCase()} ${
              level === module.level ? 'selected' : ''
            }`}
            key={module.level}
          >
            <div className="module-card-heading">
              <span className="module-number">CHAPTER {String(index + 1).padStart(2, '0')}</span>
              <span className="module-status">
                {level === module.level ? (
                  <>
                    <Check size={13} /> Selected level
                  </>
                ) : (
                  <>
                    <span className="live-dot" /> Foundation course
                  </>
                )}
              </span>
            </div>
            <div className="module-identity">
              <strong className="module-level">{module.level}</strong>
              <div className="module-symbol" aria-hidden="true">
                {index === 0 ? <MessageCircle /> : <Sprout />}
              </div>
            </div>
            <h3>{module.title}</h3>
            <span className="module-cefr-name">{cefrStages[module.level].name}</span>
            <p className="module-goal">{module.goal}</p>
            <div className="module-counts">
              <span>
                <BookOpen size={15} /> {module.units.length} foundation units
              </span>
              <span>
                <MessageCircle size={15} /> {module.conversations.length} conversations
              </span>
              <span>{module.vocabulary.length} vocabulary entries</span>
            </div>
            <button className="module-link" onClick={() => openModule(module.level)}>
              Explore {module.level}
              <span>
                <ArrowUpRight size={20} />
              </span>
            </button>
          </article>
        ))}
      </div>

      <StructuralLeapPanel
        supportLang={supportLang}
        showLatin={showLatin}
        showCyrillic={showCyrillic}
        speak={speak}
      />

      {planned.length > 0 && (
        <section className="future-chapters" aria-labelledby="future-title">
          <div className="curriculum-section-heading">
            <div>
              <span className="eyebrow">THE ROAD AHEAD</span>
              <h2 id="future-title">Focused lessons in preparation.</h2>
            </div>
            <span className="roadmap-note">Focused lessons · B1 to C2 in development</span>
          </div>
          <div className="future-grid">
            {planned.map((module) => (
              <button
                className={`future-module ${level === module.level ? 'selected' : ''}`}
                key={module.level}
                onClick={() => openModule(module.level)}
                aria-label={`View ${module.level} roadmap`}
              >
                <span className="future-module-top">
                  <strong>{module.level}</strong>
                  <span>FOCUSED LESSONS</span>
                </span>
                <span className="future-module-title">{module.title}</span>
                <ArrowUpRight size={17} />
              </button>
            ))}
          </div>
        </section>
      )}

      <p className="curriculum-scope">
        <BookOpen size={16} /> All levels remain open to explore. A1 and A2 are complete foundation courses; B1 to C2 are tracked honestly as Focused lessons and never claim official proficiency certification.
      </p>
    </section>
  );
}

export function PlannedModule({
  level,
  onChooseLevel,
}: {
  level: CefrLevel;
  onChooseLevel: (level: CefrLevel) => void;
}) {
  const module = moduleFor(level);
  return (
    <section className="planned-module">
      <BookOpen size={32} />
      <span className="level-tag">{level} · Focused lessons</span>
      <h2>{module.title}</h2>
      <p>{module.goal}</p>
      <p>
        No {level} Focused lessons are published yet. Earlier-level A1 and A2 material is never relabelled as {level}. Open Five-skill study path for {cefrStages[level].name} targets or explore A1 and A2 foundations below.
      </p>
      <div className="planned-actions">
        {curriculum
          .filter((item) => item.status !== 'planned')
          .map((item) => (
            <button
              className="btn btn-outline"
              key={item.level}
              onClick={() => onChooseLevel(item.level)}
            >
              Study {item.level}
              <ArrowRight size={16} />
            </button>
          ))}
      </div>
    </section>
  );
}
