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
