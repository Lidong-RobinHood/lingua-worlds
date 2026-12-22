// ADR-0056: the local guide speaks — her portrait (drawn from pack parts), her name, one line in the target language
// (voice first where the device has one), the translation only on request. Used on the Journal home and at a place.
import { useEffect, useState } from 'react';
import { helpLangs, voiceOf } from '@lw/core';
import type { JourneyText, PackGuide } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useServices, type PackEntry } from '../../state/services';
import { Icon } from '../../ui/components/Icon';
import { GuidePortrait } from '../../ui/components/journey/Parts';
import { glossOf } from '../../ui/components/journey/vars';
import { useJourney } from './context';
import { posterUrl } from './posterUrl';

export function GuideCard({ entry, guide, line, variety }: { entry: PackEntry; guide: PackGuide; line: JourneyText; /** ADR-0078: the place's variety */ variety?: string | undefined }) {
  const s = useServices();
  const { lang: uiLang } = useI18n();
  const { tj } = useJourney();
  const { profile } = useProfile();
  const [gloss, setGloss] = useState(false);
  const [voice, setVoice] = useState(false);
  const v = voiceOf(entry.pack.manifest, undefined, { variety });
  const tl = v.lang;
  useEffect(() => {
    if (!s.tts) return;
    let live = true;
    void s.tts.listVoices(tl).then(
      (v) => live && setVoice(v.length > 0),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [s, tl]);
  const readerLangs = profile ? helpLangs(profile) : [uiLang];
  const name = glossOf(guide.name, readerLangs);
  return (
    <section className="j-guide" data-testid="guide">
      <GuidePortrait parts={guide.portrait} picture={posterUrl(s, entry.pack.manifest.lang, guide)} />
      <div>
        <p className="j-guide-who">
          <strong>
            <span lang={tl}>{guide.name.text}</span>
            {name !== guide.name.text && ` · ${name}`}
          </strong>
          {/* ADR-0087: the guide's role shows with the translation; screen readers always get it */}
          <span className={gloss ? 'j-quiet' : 'sr-only'}>{glossOf({ text: '', gloss: guide.role }, readerLangs)}</span>
        </p>
        <p className="j-line" lang={tl} data-testid="guide-line">
          {entry.pack.text.typography.display(line.text)}
        </p>
        {gloss && <p className="j-quiet">{glossOf(line, readerLangs)}</p>}
        <div className="j-guide-acts">
          {voice && (
            <button type="button" className="linkbtn" onClick={() => void s.tts?.speak(line.text, { ...v })}>
              <Icon name="speaker" size={18} /> {tj('journey.guide.listen')}
            </button>
          )}
          <button type="button" className="linkbtn" aria-expanded={gloss} onClick={() => setGloss((x) => !x)}>
            {tj(gloss ? 'journey.guide.hide' : 'journey.guide.show')}
          </button>
        </div>
      </div>
    </section>
  );
}
