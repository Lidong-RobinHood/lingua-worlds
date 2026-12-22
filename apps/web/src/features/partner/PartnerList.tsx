// ADR-0093: the built-in partner's talks of the current language, by place and level. Nothing here needs a key or a model.
import { useEffect, useState } from 'react';
import type { Dialogue } from '@lw/core/tutor';
import { Screen } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { supportLangFor } from '../ai/context';
import { useTPartner } from './useTPartner';
import { FREE_TALK } from '../../state/releaseFlags';

export function PartnerList() {
  const s = useServices();
  const nav = useNav();
  const tp = useTPartner();
  const { lang: uiLang } = useI18n();
  const { currentLang } = useProfile();
  const entry = s.packs.find((p) => p.pack.manifest.lang === currentLang);
  const [list, setList] = useState<Dialogue[] | undefined>();
  useEffect(() => {
    let live = true;
    void (async () => {
      const all = (await entry?.pack.dialogues?.load())?.dialogues ?? [];
      if (live) setList(all);
    })().catch(() => live && setList([]));
    return () => {
      live = false;
    };
  }, [entry]);
  const [persona, setPersona] = useState<string | undefined>();
  useEffect(() => {
    if (!FREE_TALK) return;
    let live = true;
    void entry?.pack.chat?.load().then((c) => live && setPersona(c.persona.name), () => undefined);
    return () => {
      live = false;
    };
  }, [entry]);
  const tl = entry?.pack.input?.inputAttrs.lang ?? entry?.pack.manifest.bcp47;
  const sl = entry ? supportLangFor(entry.pack, uiLang) : uiLang;
  return (
    <Screen title={tp('partner.open')} back={{ label: tp('partner.title'), onClick: () => nav.go('/talk') }} info={<p>{tp('partner.openSub')}</p>}>
      {persona && (
        <button type="button" className="card stack" data-testid="partner-card-chat" style={{ textAlign: 'left', width: '100%', font: 'inherit', color: 'inherit', cursor: 'pointer', minHeight: 44 }} onClick={() => nav.go(`/partner/chat?lang=${encodeURIComponent(entry!.pack.manifest.lang)}`)}>
          <strong style={{ display: 'block' }}>{tp('partner.chat.open')}</strong>
          <span className="small muted" style={{ display: 'block' }}>{tp('partner.chat.openSub', { name: persona })}</span>
        </button>
      )}
      {list === undefined && <p role="status">{tp('partner.loading')}</p>}
      {list?.length === 0 && <p>{tp('partner.none')}</p>}
      {list?.map((d) => (
        <button key={d.id} type="button" className="card stack" data-testid={`partner-card-${d.id}`} style={{ textAlign: 'left', width: '100%', font: 'inherit', color: 'inherit', cursor: 'pointer', minHeight: 44 }} onClick={() => nav.go(`/partner/${encodeURIComponent(d.id)}?lang=${encodeURIComponent(entry!.pack.manifest.lang)}`)}>
          <span className="tl" lang={tl} style={{ display: 'block' }}>
            {d.title.text}
          </span>
          <span className="small muted" style={{ display: 'block' }}>
            {d.level} · {d.title.gloss[sl] ?? d.title.gloss[entry?.pack.manifest.supportLanguages[0] ?? sl]}
          </span>
        </button>
      ))}
    </Screen>
  );
}
