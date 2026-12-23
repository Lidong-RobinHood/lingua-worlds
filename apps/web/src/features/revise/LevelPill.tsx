// ADR-0108: the level pill beside the language pill (same shape, 44 px).
import { useState } from 'react';
import type { LibraryLevelBand } from '@lw/core';
import { Icon } from '../../ui/components/Icon';
import { LevelSheet } from './LevelSheet';
import { useTRevise } from './useTRevise';
import './revise.css';

export function LevelPill({ lang, levels, value, onPick }: { lang: string; levels: readonly LibraryLevelBand[]; value: string | null; onPick(level: string | null): void }) {
  const tr = useTRevise();
  const [open, setOpen] = useState(false);
  const name = value ?? tr('revise.allLevels');
  return (
    <>
      <button type="button" className="langbtn lvpill" data-testid="level-pill" data-level={value ?? ''} aria-haspopup="dialog" aria-label={`${tr('revise.levelLabel')}: ${name}`} onClick={() => setOpen(true)}>
        <span className="langbtn-name">{name}</span>
        <Icon name="down" size={18} />
      </button>
      {open && <LevelSheet lang={lang} levels={levels} value={value} onPick={onPick} onClose={() => setOpen(false)} />}
    </>
  );
}
