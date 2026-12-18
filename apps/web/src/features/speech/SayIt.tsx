// ADR-0055 addendum: speaking where every pack has content. `SayIt` is the optional "Say it" card of a lesson (on a
// line the learner just heard); `SpeakSheet` is the reader's "repeat this sentence" sheet. Both are the one
// SpeakBox control: listen, speak, compare. Nothing here is graded, stored or counted (ADR-0034, ADR-0042).
import { Sheet } from '../../ui/components/Sheet';
import { Icon } from '../../ui/components/Icon';
import { InfoButton } from '../../ui/components/InfoButton';
import { SpeakBox, SpeechRouteInfo } from './SpeakBox';
import { useTSpeak } from './useTSpeak';
import { ToolPill } from '../session/CardBits';

export interface SayLine {
  text: string;
  /** plays the model clip, when the line has one */
  playModel?: () => void;
}

interface Common {
  /** BCP-47 tag of the target language */
  lang: string;
  normalise(text: string): string;
}

export function SayIt({ lang, line, normalise, onCantSpeak }: Common & { line: SayLine; /** ADR-0084: "Can't speak now" (always offered): the reading version instead, no speaking for the rest of the lesson */ onCantSpeak?: () => void }) {
  const t = useTSpeak();
  return (
    <section className="card stack say-it" data-testid="say-it" aria-label={t('speak.sayIt.title')}>
      {/* ADR-0090 (item 13): one mic button and "Can't speak"; the two sentences and the setup link sit behind ⓘ */}
      <div className="say-it-head">
        <Icon name="mic" size={20} /> <strong>{t('speak.sayIt.title')}</strong>
        {onCantSpeak && <ToolPill icon="micOff" short={t('speak.cantSpeakShort')} label={t('speak.cantSpeak')} onClick={onCantSpeak} testId="cant-speak" />}
        <InfoButton about={t('speak.sayIt.title')} testId="say-it-info">
          <p>{t('speak.sayIt.help')}</p>
          <SpeechRouteInfo lang={lang} />
        </InfoButton>
      </div>
      <SpeakBox compact mode="practise" lang={lang} expected={line.text} normalise={normalise} {...(line.playModel ? { playModel: line.playModel } : {})} />
    </section>
  );
}

export function SpeakSheet({ lang, line, display, normalise, onClose, roman }: Common & { line: SayLine; /** the line as shown (pack typography) */ display(text: string): string; onClose(): void; /** ADR-0052 addendum 4: the line in Latin letters ("Show romaji" on) */ roman?: { text: string; lang?: string } }) {
  const t = useTSpeak();
  return (
    <Sheet label={t('speak.sheet.title')} onClose={onClose} testId="speak-sheet">
      <h2>{t('speak.sheet.title')}</h2>
      <p className="tl" lang={lang} data-testid="speak-line">
        {display(line.text)}
        {roman && (
          <span className="roman-line" lang={roman.lang} aria-hidden="true" data-testid="roman-line">
            {roman.text}
          </span>
        )}
      </p>
      <SpeakBox mode="practise" lang={lang} expected={line.text} normalise={normalise} {...(line.playModel ? { playModel: line.playModel } : {})} />
    </Sheet>
  );
}
