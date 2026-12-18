// Owner decision 11 Dec 2026 (declutter): explanations live behind a small ⓘ button next to what they explain and open
// in a sheet, so the screen stays clean and nothing is lost. The button's name says what it explains.
import { useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { useI18n } from '../../state/i18n';

export function InfoButton({ about, title, children, testId }: { /** what is explained, for the button's name */ about: string; title?: string; children: ReactNode; testId?: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="infobtn" aria-label={t('common.infoAbout', { what: about })} aria-haspopup="dialog" {...(testId ? { 'data-testid': testId } : {})} onClick={() => setOpen(true)}>
        <Icon name="info" size={20} />
      </button>
      {open && (
        <Sheet label={title ?? about} onClose={() => setOpen(false)} {...(testId ? { testId: `${testId}-sheet` } : {})}>
          <h2>{title ?? about}</h2>
          <div className="info-body">{children}</div>
        </Sheet>
      )}
    </>
  );
}

/** ADR-0087 (less text everywhere): a heading with its explanation behind ⓘ beside it instead of a paragraph under it. */
export function HeadInfo({ title, info, level = 2, className = 'section-title', id, testId }: { title: string; info?: ReactNode; level?: 2 | 3; className?: string; id?: string; testId?: string }) {
  const H = level === 2 ? 'h2' : 'h3';
  const head = (
    <H className={className} {...(id ? { id } : {})}>
      {title}
    </H>
  );
  if (!info) return head;
  return (
    <div className="title-row">
      {head}
      <InfoButton about={title} {...(testId ? { testId } : {})}>
        {info}
      </InfoButton>
    </div>
  );
}
