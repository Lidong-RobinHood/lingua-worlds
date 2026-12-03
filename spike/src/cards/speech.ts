import { Log, autoRow, button, card, el, errText, manualRow } from '../ui';

// Spike only: language tags are fine here (the spike is outside the app's lang-literal rule).
const LANGS: [string, string, string][] = [
  ['ja-JP', '日本語', 'おはようございます'],
  ['fr-FR', 'Français', 'Bonjour, comment ça va ?'],
  ['es-ES', 'Español', 'Buenos días, ¿qué tal?'],
];

interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null;
  onerror: ((e: { error: string; message?: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

export function speechCard(): void {
  const body = card(
    'speech',
    '6 · Web Speech recognition (ja / fr / es)',
    'Expected to be unavailable in the installed iPhone app. Test in installed mode on both phones: tap a language, say the sentence shown. Speech is sent to Google/Apple by the browser; this is only a test.',
  );
  const log = new Log(body);
  const w = window as unknown as Record<string, unknown>;
  const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as (new () => RecognitionLike) | undefined;
  const avail = autoRow(body, 'speech.api', 'SpeechRecognition API present');
  avail(Ctor ? 'info' : 'fail', Ctor ? 'present (may still fail when used)' : 'not present');

  for (const [tag, name, sample] of LANGS) {
    const row = autoRow(body, `speech.${tag}`, `Recognition ${tag}`);
    const run = (): void => {
      if (!Ctor) return row('fail', 'unavailable (API missing)');
      try {
        const r = new Ctor();
        r.lang = tag;
        r.interimResults = false;
        r.maxAlternatives = 1;
        r.continuous = false;
        let got = false;
        r.onstart = () => log.add(`${tag}: listening…`);
        r.onresult = (e) => {
          got = true;
          const alt = e.results[0]?.[0];
          log.add(`${tag}: "${alt?.transcript}" (${alt?.confidence?.toFixed(2)})`);
          row('pass', `heard "${alt?.transcript ?? ''}"`);
        };
        r.onerror = (e) => {
          log.add(`${tag}: error ${e.error} ${e.message ?? ''}`);
          row('fail', `error ${e.error}`);
          got = true;
        };
        r.onend = () => {
          if (!got) row('fail', 'ended without result');
        };
        r.start();
        setTimeout(() => r.stop(), 8000);
      } catch (e) {
        row('fail', errText(e));
      }
    };
    body.append(
      el('div', { class: 'btns' }, button(`🎤 ${name}`, run), el('span', { lang: tag.slice(0, 2), class: 'tl' }, sample)),
    );
  }
  manualRow(
    body,
    'speech.mic-prompts',
    'Microphone permission prompt repeats?',
    'Pass if the phone asked for microphone access once and not again on each tap. Fail if it asks every time (note how often).',
  );
}
