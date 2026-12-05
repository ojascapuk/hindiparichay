import { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Headphones, RotateCcw, Volume2 } from 'lucide-react';
import { ReadingAids, SupportCopy } from './BilingualText.js';
import type { CourseUnit, RawCheck } from './data.js';
import {
  editDraft,
  emptyEntry,
  notebookKey,
  parseNotebook,
  type PracticeEntry,
  type PracticeNotebook,
} from './notebook.js';
import { practiceSkills, skillLabels, type PracticeSkill } from './skills.js';
import type { SupportLang } from './text.js';

function loadNotebook() {
  try {
    return { notebook: parseNotebook(localStorage.getItem(notebookKey)), error: '' };
  } catch {
    return {
      notebook: {} as PracticeNotebook,
      error:
        'Your saved notebook could not be read. It has not been overwritten; this session’s edits stay in memory.',
    };
  }
}

function optionText(opt: RawCheck['options'][number], supportLang: SupportLang): string {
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

export function PracticePanel({
  unit,
  solved,
  onSolve,
  supportLang,
  showLatin,
  showCyrillic,
  speak,
  onStop,
}: {
  unit: CourseUnit;
  solved: string[];
  onSolve: (id: string) => void;
  supportLang: SupportLang;
  showLatin: boolean;
  showCyrillic: boolean;
  speak: (text: string) => void;
  onStop?: () => void;
}) {
  const [skill, setSkill] = useState<PracticeSkill>('grammar');
  const [initial] = useState(loadNotebook);
  const [notebook, setNotebook] = useState(initial.notebook);
  const [storageError, setStorageError] = useState(initial.error);
  const [attempt, setAttempt] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [transcript, setTranscript] = useState(false);
  const [model, setModel] = useState(false);
  const stopRef = useRef(onStop);
  stopRef.current = onStop;
  useEffect(() => () => stopRef.current?.(), []);

  const entry = notebook[unit.id] ?? emptyEntry();
  const questions: RawCheck[] =
    skill === 'grammar'
      ? unit.checks
      : skill === 'reading'
        ? unit.reading.checks
        : skill === 'listening'
          ? [unit.listening.check]
          : [];
  const production =
    skill === 'writing'
      ? unit.writingPrompt
      : skill === 'speaking'
        ? unit.speakingPrompt
        : null;
  const checked = skill === 'writing' ? entry.writingCriteria : entry.speakingCriteria;

  function updateEntry(next: PracticeEntry) {
    const nextNotebook = { ...notebook, [unit.id]: next };
    setNotebook(nextNotebook);
    if (storageError) return;
    try {
      localStorage.setItem(notebookKey, JSON.stringify(nextNotebook));
    } catch {
      setStorageError(
        'Your notebook could not be saved. Current edits remain in memory; copy your response before leaving.',
      );
    }
  }

  function selectSkill(next: PracticeSkill) {
    onStop?.();
    setSkill(next);
    setTranscript(false);
    setModel(false);
  }

  function toggleCriterion(index: number) {
    const next = checked.includes(index)
      ? checked.filter((item) => item !== index)
      : [...checked, index];
    updateEntry(
      skill === 'writing'
        ? { ...entry, writingCriteria: next }
        : { ...entry, speakingCriteria: next },
    );
  }

  return (
    <section className="book-practice" aria-label={`${unit.title.en}: five-skill practice`}>
      <div className="book-practice-heading">
        <div>
          <span className="eyebrow muted">
            {unit.level} · WEEK {unit.weekNumber} · FIVE-SKILL PRACTICE
          </span>
          <h2>
            <span lang="hi">{unit.hindiTitle}</span> ·{' '}
            <SupportCopy text={unit.title} supportLang={supportLang} />
          </h2>
          <p>
            <SupportCopy text={unit.goal} supportLang={supportLang} />
          </p>
        </div>
        <BookOpen size={28} />
      </div>

      <div className="skill-tabs" role="group" aria-label="Practice skill">
        {practiceSkills.map((item) => (
          <button
            key={item}
            aria-pressed={skill === item}
            onClick={() => selectSkill(item)}
          >
            {skillLabels[item]}
          </button>
        ))}
      </div>

      <div className="practice-skill" key={`${skill}-${attempt}`}>
        <h3>{skillLabels[skill]}</h3>

        {skill === 'grammar' && (
          <div className="practice-preparation">
            {unit.notes.map((note, idx) => (
              <p key={idx}>
                <SupportCopy text={note} supportLang={supportLang} />
              </p>
            ))}
          </div>
        )}

        {skill === 'reading' && (
          <>
            <p className="practice-passage" lang="hi">
              {unit.reading.hi}
            </p>
            <ReadingAids
              latinApprox={unit.reading.latinApprox}
              cyrillicApprox={unit.reading.cyrillicApprox}
              showLatin={showLatin}
              showCyrillic={showCyrillic}
            />
            <details>
              <summary>Show English and Russian support</summary>
              <p>
                <SupportCopy
                  text={{ en: unit.reading.en, ru: unit.reading.ru }}
                  supportLang={supportLang}
                />
              </p>
            </details>
          </>
        )}

        {skill === 'listening' && (
          <>
            <p>Listen first, then answer for meaning. The transcript is hidden by default.</p>
            <div className="practice-audio">
              <button className="btn btn-primary" onClick={() => speak(unit.listening.hi)}>
                <Headphones size={18} />
                Play listening passage (hi-IN)
              </button>
              <button className="btn btn-outline" onClick={() => onStop?.()}>
                Stop audio
              </button>
            </div>
            <p className="practice-context">
              <SupportCopy text={unit.listening.ttsDisclaimer} supportLang={supportLang} />
            </p>
            <button
              className="text-button"
              aria-expanded={transcript}
              onClick={() => setTranscript(!transcript)}
            >
              {transcript ? 'Hide transcript' : 'Reveal transcript'}
            </button>
            {transcript && (
              <div>
                <p className="practice-passage" lang="hi">
                  {unit.listening.hi}
                </p>
                <ReadingAids
                  latinApprox={unit.listening.latinApprox}
                  cyrillicApprox={unit.listening.cyrillicApprox}
                  showLatin={showLatin}
                  showCyrillic={showCyrillic}
                />
                <details>
                  <summary>Show English and Russian support</summary>
                  <p>
                    <SupportCopy
                      text={{ en: unit.listening.en, ru: unit.listening.ru }}
                      supportLang={supportLang}
                    />
                  </p>
                </details>
              </div>
            )}
          </>
        )}

        {questions.length > 0 && (
          <>
            <div className="practice-question-heading">
              <span>
                {questions.filter((q) => solved.includes(q.id)).length}/{questions.length} checks cleared across visits
              </span>
              <button
                className="text-button"
                onClick={() => {
                  setAnswers({});
                  setAttempt(attempt + 1);
                }}
              >
                <RotateCcw size={15} />
                Try again
              </button>
            </div>
            {questions.map((question) => {
              const chosen = answers[question.id];
              const isAnswered = chosen !== undefined;
              return (
                <fieldset className="practice-question" key={question.id}>
                  <legend>
                    <SupportCopy text={question.prompt} supportLang={supportLang} />
                  </legend>
                  <div className="practice-options">
                    {question.options.map((option, idx) => {
                      const label = optionText(option, supportLang);
                      return (
                        <button
                          key={idx}
                          disabled={isAnswered}
                          onClick={() => {
                            setAnswers((previous) => ({ ...previous, [question.id]: idx }));
                            if (idx === question.correctIndex) onSolve(question.id);
                          }}
                          className={
                            isAnswered && idx === question.correctIndex
                              ? 'answer-correct'
                              : chosen === idx
                                ? 'answer-incorrect'
                                : ''
                          }
                        >
                          {label}
                          {isAnswered && idx === question.correctIndex && <Check size={17} />}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <div className="practice-feedback" role="status">
                      <strong>
                        {chosen === question.correctIndex
                          ? 'Correct (10 XP earned once).'
                          : 'Review the explanation below.'}
                      </strong>
                      <p>
                        <SupportCopy text={question.explanation} supportLang={supportLang} />
                      </p>
                    </div>
                  )}
                </fieldset>
              );
            })}
          </>
        )}

        {production && (
          <>
            <p>
              <SupportCopy text={production.prompt} supportLang={supportLang} />
            </p>
            <label className="notebook-label" htmlFor={`${unit.id}-${skill}`}>
              {skill === 'writing'
                ? 'Your Hindi response (Devanagari)'
                : 'Speaking notes or feedback from your partner'}
            </label>
            <textarea
              id={`${unit.id}-${skill}`}
              maxLength={20000}
              rows={7}
              value={skill === 'writing' ? entry.writing : entry.speakingNotes}
              onChange={(event) =>
                updateEntry(
                  editDraft(entry, skill as 'writing' | 'speaking', event.target.value),
                )
              }
            />
            <p className="practice-context">
              {storageError || 'Saved locally in this browser as you type; editing clears prior self-review checks.'}{' '}
              {skill === 'speaking'
                ? 'Speak aloud or use your own device recorder; this portal never records or uploads microphone audio.'
                : 'No automatic grading. Check Devanagari forms and ask a partner for feedback.'}
            </p>
            <fieldset className="practice-rubric">
              <legend>
                Self-review · {checked.length}/{production.selfReviewCriteria.length}
              </legend>
              {production.selfReviewCriteria.map((criterion, index) => (
                <label key={index}>
                  <input
                    type="checkbox"
                    checked={checked.includes(index)}
                    disabled={skill === 'writing' && !entry.writing.trim()}
                    onChange={() => toggleCriterion(index)}
                  />
                  <SupportCopy text={criterion} supportLang={supportLang} />
                </label>
              ))}
            </fieldset>
            <button
              className="text-button"
              aria-expanded={model}
              onClick={() => setModel(!model)}
            >
              {model ? 'Hide model response' : 'Compare with one possible response'}
            </button>
            {model && (
              <div className="practice-model">
                <p lang="hi">{production.modelResponse.hi}</p>
                <ReadingAids
                  latinApprox={production.modelResponse.latinApprox}
                  cyrillicApprox={production.modelResponse.cyrillicApprox}
                  showLatin={showLatin}
                  showCyrillic={showCyrillic}
                />
                <p>
                  <SupportCopy
                    text={{
                      en: production.modelResponse.en,
                      ru: production.modelResponse.ru,
                    }}
                    supportLang={supportLang}
                  />
                </p>
                <button
                  className="text-button"
                  onClick={() => speak(production.modelResponse.hi)}
                >
                  <Volume2 size={16} />
                  Hear model
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
