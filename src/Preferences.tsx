import { useEffect, useRef } from 'react';
import { Headphones, Type, X } from 'lucide-react';
import { readingFonts, sizePresets, type Preferences } from './preferences.js';
import type { Playback } from './speech.js';
import type { SupportLang } from './text.js';

export function LearningPreferences({
  open,
  onClose,
  preferences,
  onChange,
  playback,
  onStop,
  onPreview,
  error,
  notice,
  onReset,
}: {
  open: boolean;
  onClose: () => void;
  preferences: Preferences;
  onChange: (preferences: Preferences) => void;
  playback: Playback | null;
  onStop: () => void;
  onPreview: () => void;
  error: string;
  notice: string;
  onReset: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element || !open) return;
    element.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <dialog
      ref={dialog}
      className="settings-drawer"
      aria-labelledby="settings-heading"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="settings-drawer-content">
        <header className="settings-header">
          <div>
            <span className="eyebrow muted">YOUR WORKSPACE</span>
            <h2 id="settings-heading">Reading and audio</h2>
          </div>
          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Close reading and audio settings"
            autoFocus
          >
            <X size={22} />
          </button>
        </header>

        <div className="settings-body">
          <section className="settings-section" aria-labelledby="audio-heading">
            <h3 id="audio-heading">
              <Headphones size={20} />
              Audio playback (hi-IN)
            </h3>
            <div className="preference-field">
              <div className="setting-label">
                <label htmlFor="speech-rate">Speech speed</label>
                <output htmlFor="speech-rate">{preferences.rate.toFixed(2)}×</output>
              </div>
              <input
                id="speech-rate"
                type="range"
                min="0.5"
                max="1.5"
                step="0.05"
                value={preferences.rate}
                onChange={(event) =>
                  onChange({ ...preferences, rate: Number(event.target.value) })
                }
              />
              <div className="range-labels">
                <span>Slower · 0.50×</span>
                <span>Faster · 1.50×</span>
              </div>
            </div>
            <div className="preference-field">
              <label htmlFor="speech-mode">Playback mode</label>
              <select
                id="speech-mode"
                value={preferences.speechMode}
                onChange={(event) =>
                  onChange({
                    ...preferences,
                    speechMode: event.target.value === 'words' ? 'words' : 'continuous',
                  })
                }
              >
                <option value="continuous">Natural phrases</option>
                <option value="words">Word by word (280 ms gap)</option>
              </select>
            </div>
            <p className="setting-help">
              Applies to every Hindi audio button. Word mode splits whitespace tokens as a listening aid rather than true phonetic segmentation. Changing speed or mode stops current audio.
            </p>
            <div className="settings-actions">
              <button className="btn btn-outline" onClick={onPreview}>
                Try voice
              </button>
              <button className="btn btn-outline" disabled={!playback} onClick={onStop}>
                Stop audio
              </button>
            </div>
            {notice && (
              <p className="setting-notice" role="status">
                {notice}
              </p>
            )}
          </section>

          <section className="settings-section" aria-labelledby="reading-heading">
            <h3 id="reading-heading">
              <Type size={20} />
              Reading and support language
            </h3>
            <div className="preference-field">
              <label htmlFor="drawer-support-lang">Support language</label>
              <select
                id="drawer-support-lang"
                value={preferences.supportLang}
                onChange={(event) =>
                  onChange({
                    ...preferences,
                    supportLang: event.target.value as SupportLang,
                  })
                }
              >
                <option value="both">English and Russian</option>
                <option value="en">English</option>
                <option value="ru">Russian</option>
              </select>
            </div>
            <div className="preference-field">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={preferences.showLatin}
                  onChange={(event) =>
                    onChange({ ...preferences, showLatin: event.target.checked })
                  }
                />
                Latin reading aid (approximate)
              </label>
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={preferences.showCyrillic}
                  onChange={(event) =>
                    onChange({ ...preferences, showCyrillic: event.target.checked })
                  }
                />
                Cyrillic reading aid (approximate)
              </label>
            </div>
            <div className="preference-field">
              <label htmlFor="reading-font">Reading font</label>
              <select
                id="reading-font"
                value={preferences.font}
                onChange={(event) => {
                  const font = event.target.value;
                  if (font === 'system' || font === 'book' || font === 'spacious') {
                    onChange({ ...preferences, font });
                  }
                }}
              >
                {Object.entries(readingFonts).map(([id, font]) => (
                  <option value={id} key={id}>
                    {font.label}
                  </option>
                ))}
              </select>
            </div>
            <fieldset className="size-presets">
              <legend>
                Text size <span>{preferences.size} px</span>
              </legend>
              <div className="preset-grid">
                {sizePresets.map((preset) => (
                  <label
                    key={preset.size}
                    className={preferences.size === preset.size ? 'selected' : ''}
                  >
                    <input
                      type="radio"
                      name="reading-size"
                      checked={preferences.size === preset.size}
                      onChange={() => onChange({ ...preferences, size: preset.size })}
                    />
                    <span>{preset.label}</span>
                    <small>{preset.size} px</small>
                  </label>
                ))}
              </div>
              {!sizePresets.some((preset) => preset.size === preferences.size) && (
                <p className="setting-help">
                  Your saved custom size is kept until you choose a preset.
                </p>
              )}
            </fieldset>
            <div className="preference-field">
              <label htmlFor="reading-line-height">Line spacing</label>
              <select
                id="reading-line-height"
                value={preferences.lineHeight}
                onChange={(event) =>
                  onChange({
                    ...preferences,
                    lineHeight: event.target.value === 'relaxed' ? 'relaxed' : 'golden',
                  })
                }
              >
                <option value="golden">Golden · 1.618</option>
                <option value="relaxed">Relaxed · 2.0</option>
              </select>
            </div>
            <div className="reading-preview">
              <span className="eyebrow muted">LIVE PREVIEW</span>
              <p lang="hi">मैं हर दिन हिंदी बोलने का अभ्यास करता हूँ।</p>
              <p>I practise speaking Hindi every day.</p>
              <p lang="ru">Я каждый день практикуюсь в разговорном хинди.</p>
            </div>
            <p className="setting-help">
              Devanagari headline bars and matras keep full vertical breathing room on a golden-ratio scale.
            </p>
          </section>

          {error && (
            <p className="preferences-error" role="alert">
              {error} Use Reset reading and audio to retry saving.
            </p>
          )}
          <div className="settings-reset">
            <p className="setting-help">
              Changes save automatically on this device. Learning progress is not affected.
            </p>
            <button className="text-button" onClick={onReset}>
              Reset reading and audio
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export function PlaybackStatus({
  playback,
  rate,
  onStop,
}: {
  playback: Playback | null;
  rate: number;
  onStop: () => void;
}) {
  if (!playback) return null;
  return (
    <div className="playback-status" role="status">
      {playback.mode === 'words' ? (
        <>
          <span>
            Word {playback.index + 1} of {playback.total}
          </span>
          <strong lang="hi">{playback.text}</strong>
        </>
      ) : (
        <span>Playing Hindi audio at {rate.toFixed(2)}×</span>
      )}
      <button className="btn btn-outline" onClick={onStop} aria-label="Stop playback">
        Stop
      </button>
    </div>
  );
}
