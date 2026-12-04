// UI_SPEC §3.3 lapse-rescue sheet (ALGORITHMS §14): suggested hooks / my sentence / my own hook, "Not now",
// "Never for this item"; leech options after 3 lapses (park, simpler sentences, keep). No guilt copy.
import { useState } from 'react';
import { mnemonicSuggestions, poolFromHooks } from '@lw/core';
import type { LanguagePack, MnemonicRow } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { usePackHooks } from '../memory/Hooks';

export function RescueSheet({ pack, unitId, support, onSave, onDecline }: { pack: LanguagePack; unitId: string; support: string[]; onSave(type: MnemonicRow['type'], text: string, source: MnemonicRow['source']): void; onDecline(never: boolean): void }) {
  const { t } = useI18n();
  const [mode, setMode] = useState<'personal' | 'own' | undefined>();
  const [text, setText] = useState('');
  // §14 suggestions: the pack's mnemonic pool, or its memory hooks (mnemonics and scenes; ADR-0053)
  const hooks = usePackHooks(pack);
  const suggestions = mnemonicSuggestions(pack.aids?.mnemonicPool ?? poolFromHooks(hooks), unitId, support);
  return (
    <section className="card stack" data-testid="rescue" aria-labelledby="rescue-title">
      <h2 id="rescue-title">{t('rescue.title')}</h2>
      {suggestions.map((sg, k) => (
        <div key={k} className="row">
          <p lang={sg.lang}>{sg.text}</p>
          <button type="button" className="btn" onClick={() => onSave(sg.type, sg.text, 'pack')}>
            {t('rescue.use')}
          </button>
        </div>
      ))}
      <div className="row">
        <button type="button" className="pill" aria-pressed={mode === 'personal'} onClick={() => setMode('personal')}>
          {t('rescue.sentence')}
        </button>
        <button type="button" className="pill" aria-pressed={mode === 'own'} onClick={() => setMode('own')}>
          {t('rescue.own')}
        </button>
      </div>
      {mode && (
        <>
          <label htmlFor="hook">{mode === 'personal' ? t('rescue.sentenceHelp') : t('rescue.ownHelp')}</label>
          <textarea id="hook" rows={3} value={text} onChange={(e) => setText(e.target.value)} lang={mode === 'personal' ? pack.manifest.bcp47 : undefined} />
          <button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={() => onSave(mode, text, 'user')}>
            {t('rescue.save')}
          </button>
        </>
      )}
      <div className="row">
        <button type="button" className="linkbtn" onClick={() => onDecline(false)}>
          {t('rescue.notNow')}
        </button>
        <button type="button" className="linkbtn" onClick={() => onDecline(true)}>
          {t('rescue.never')}
        </button>
      </div>
    </section>
  );
}

export function LeechSheet({ onChoose }: { onChoose(choice: 'park' | 'simpler' | 'keep'): void }) {
  const { t } = useI18n();
  return (
    <section className="card stack" data-testid="leech" aria-labelledby="leech-title">
      <h2 id="leech-title">{t('leech.title')}</h2>
      <button type="button" className="btn btn-wide" onClick={() => onChoose('simpler')}>
        {t('leech.simpler')}
      </button>
      <button type="button" className="btn btn-wide" onClick={() => onChoose('park')}>
        {t('leech.park')}
      </button>
      <button type="button" className="linkbtn" onClick={() => onChoose('keep')}>
        {t('leech.keep')}
      </button>
    </section>
  );
}
