import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Headphones,
  Library,
  MessageCircle,
  PencilLine,
} from 'lucide-react';
import { SupportCopy } from './BilingualText.js';
import { StudyBenchmarksPanel } from './BlueprintResources.js';
import { course } from './data.js';
import type { CefrLevel } from './levels.js';
import { PracticePanel } from './PracticePanel.js';
import { cefrStages, practiceSkills, skillLabels } from './skills.js';
import type { SupportLang } from './text.js';

export function SkillsWorkspace({
  level,
  solved,
  onSolve,
  onCourse,
  supportLang,
  showLatin,
  showCyrillic,
  speak,
  onStop,
}: {
  level: CefrLevel;
  solved: string[];
  onSolve: (id: string) => void;
  onCourse: (id: string) => void;
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
  onStop: () => void;
}) {
  const [tab, setTab] = useState<'path' | 'practice'>('path');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const stage = cefrStages[level];
  const practiceUnits = course.filter((item) => item.level === level);
  const selected = practiceUnits.find((item) => item.id === selectedId);

  function changeTab(next: typeof tab) {
    onStop();
    setSelectedId(null);
    setTab(next);
  }

  const icons = {
    grammar: BookOpen,
    reading: Library,
    listening: Headphones,
    writing: PencilLine,
    speaking: MessageCircle,
  };

  return (
    <section className="skills-workspace" aria-label="Five-skill study path and connected practice">
      <div className="skills-banner">
        <div>
          <span className="eyebrow">
            {level} / <span lang="hi">{stage.hindi}</span>
          </span>
          <h2>{stage.name}</h2>
          <p>{stage.purpose}</p>
        </div>
        <span className="skills-coverage">
          {practiceUnits.length
            ? `${practiceUnits.length} five-skill practice lessons`
            : 'Focused lessons planned'}
        </span>
      </div>

      <div className="skills-tabs" role="group" aria-label="Study path section">
        <button aria-pressed={tab === 'path'} onClick={() => changeTab('path')}>
          Study path
        </button>
        <button aria-pressed={tab === 'practice'} onClick={() => changeTab('practice')}>
          Five-skill practice
        </button>
      </div>

      {tab === 'path' && (
        <>
          <div className="skills-section-heading">
            <span className="eyebrow muted">ONE LEVEL. FIVE AREAS OF PRACTICE.</span>
            <h2>Build the whole skill set.</h2>
            <p>
              Use grammar as a tool for understanding and expression. These CEFR learning targets guide your practice; they are distinct from institutional Hindi exams and never represent official certification.
            </p>
          </div>
          <div className="skills-skill-grid">
            {practiceSkills.map((skill) => {
              const Icon = icons[skill];
              return (
                <article className="skills-skill-card" key={skill}>
                  <Icon size={21} />
                  <h3>{skillLabels[skill]}</h3>
                  <p>{stage.targets[skill]}</p>
                  <span>
                    {practiceUnits.length
                      ? skill === 'speaking' || skill === 'writing'
                        ? 'Prompt, model, and self-review'
                        : skill === 'listening'
                          ? 'Synthetic hi-IN audio and checks'
                          : 'Guided practice and checks'
                      : 'Focused lessons planned'}
                  </span>
                </article>
              );
            })}
          </div>

          {stage.sequence.length > 0 && (
            <div className="skills-sequence">
              <h2>Your course sequence</h2>
              {stage.sequence.map((step, index) => (
                <article className="skills-step" key={step.title}>
                  <span className="skills-step-number">0{index + 1}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.focus}</p>
                    <div className="skills-unit-links">
                      {step.unitIds.map((id) => {
                        const unit = course.find((item) => item.id === id);
                        if (!unit) return null;
                        const cleared = [
                          ...unit.checks,
                          ...unit.reading.checks,
                          unit.listening.check,
                        ].every((q) => solved.includes(q.id));
                        return (
                          <button key={id} onClick={() => onCourse(id)}>
                            {cleared && <Check size={14} />}
                            <SupportCopy text={unit.title} supportLang={supportLang} />
                            <ArrowUpRight size={14} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="skills-next">
            <h3>Evidence before the next level</h3>
            <p>{stage.nextEvidence}</p>
            <p>
              Keep interactive checks, listening/reading comprehension, and self-reviewed writing/speaking separate. Earning XP or clearing checks supports learning rather than certifying proficiency.
            </p>
            <button className="btn btn-primary" onClick={() => changeTab('practice')}>
              {practiceUnits.length ? 'Practise all five skills' : 'View practice status'}
              <ArrowRight size={16} />
            </button>
          </div>

          <StudyBenchmarksPanel supportLang={supportLang} />
        </>
      )}

      {tab === 'practice' &&
        (selected ? (
          <>
            <button
              className="text-button practice-back"
              onClick={() => {
                onStop();
                setSelectedId(null);
              }}
            >
              <ArrowLeft size={16} />
              All {level} practice lessons
            </button>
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
          </>
        ) : (
          <>
            <div className="skills-section-heading">
              <span className="eyebrow muted">PUT GRAMMAR INTO PRACTICE</span>
              <h2>
                {practiceUnits.length
                  ? 'Read. Listen. Write. Speak.'
                  : `${level} Focused lessons are still to come.`}
              </h2>
              <p>
                {practiceUnits.length
                  ? 'Each unit connects a Hindi grammar pattern to a reading passage, a synthetic hi-IN listening exercise, a writing task, and a speaking prompt.'
                  : stage.nextEvidence}
              </p>
            </div>
            <div className="skills-practice-grid">
              {practiceUnits.map((unit, index) => {
                const checks = [...unit.checks, ...unit.reading.checks, unit.listening.check];
                const count = checks.filter((q) => solved.includes(q.id)).length;
                return (
                  <article className="skills-practice-card" key={unit.id}>
                    <span className="eyebrow muted">
                      {level} PRACTICE / 0{index + 1}
                    </span>
                    <h3>
                      <span lang="hi">{unit.hindiTitle}</span> ·{' '}
                      <SupportCopy text={unit.title} supportLang={supportLang} />
                    </h3>
                    <p>
                      <SupportCopy text={unit.goal} supportLang={supportLang} />
                    </p>
                    <span className="practice-card-count">
                      {count}/{checks.length} checks cleared · writing and speaking self-reviewed separately
                    </span>
                    <button
                      className="btn btn-outline"
                      onClick={() => {
                        setSelectedId(unit.id);
                        window.scrollTo({ top: 0, behavior: 'instant' });
                      }}
                    >
                      Open practice
                      <ArrowRight size={16} />
                    </button>
                  </article>
                );
              })}
            </div>
            {!practiceUnits.length && (
              <button className="btn btn-outline" onClick={() => changeTab('path')}>
                Back to study path
                <ArrowLeft size={16} />
              </button>
            )}
          </>
        ))}
    </section>
  );
}
