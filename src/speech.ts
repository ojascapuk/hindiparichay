export type SpeechMode = 'continuous' | 'words';

export interface Playback {
  text: string;
  index: number;
  total: number;
  mode: SpeechMode;
}

export function speechChunks(text: string, mode: SpeechMode): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  return mode === 'continuous'
    ? [trimmed]
    : trimmed.split(/\s+/u).filter((part) => /[\p{L}\p{N}]/u.test(part));
}

export class HindiSpeechPlayer {
  private generation = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private utterance: SpeechSynthesisUtterance | null = null;

  constructor(
    private synthesis: Pick<SpeechSynthesis, 'speak' | 'cancel'>,
    private onPlayback: (playback: Playback | null) => void,
    private onError: (message: string) => void,
    private createUtterance = (text: string) => new SpeechSynthesisUtterance(text),
  ) {}

  stop() {
    this.generation++;
    clearTimeout(this.timer);
    this.timer = undefined;
    if (this.utterance) {
      this.utterance.onend = null;
      this.utterance.onerror = null;
    }
    this.utterance = null;
    this.synthesis.cancel();
    this.onPlayback(null);
  }

  play(text: string, voice: SpeechSynthesisVoice, rate: number, mode: SpeechMode) {
    this.stop();
    const chunks = speechChunks(text, mode);
    if (!chunks.length) {
      this.onError('There are no spoken words in this selection.');
      return;
    }
    const generation = this.generation;
    const next = (index: number) => {
      if (generation !== this.generation) return;
      if (index === chunks.length) {
        this.utterance = null;
        this.onPlayback(null);
        return;
      }
      const utterance = this.createUtterance(chunks[index]);
      this.utterance = utterance;
      utterance.lang = 'hi-IN';
      utterance.voice = voice;
      utterance.rate = rate;
      utterance.onend = () => {
        if (generation !== this.generation) return;
        if (mode === 'words' && index + 1 < chunks.length) {
          this.timer = setTimeout(() => next(index + 1), 280);
        } else {
          next(index + 1);
        }
      };
      utterance.onerror = (event) => {
        if (generation !== this.generation) return;
        this.stop();
        if (event.error !== 'canceled' && event.error !== 'interrupted') {
          this.onError(`Audio could not play (${event.error}). Please check your device speech settings.`);
        }
      };
      this.onPlayback({ text: chunks[index], index, total: chunks.length, mode });
      try {
        this.synthesis.speak(utterance);
      } catch (error) {
        this.stop();
        this.onError(
          `Audio could not start. ${error instanceof Error ? error.message : 'Check your speech settings.'}`,
        );
      }
    };
    next(0);
  }
}
