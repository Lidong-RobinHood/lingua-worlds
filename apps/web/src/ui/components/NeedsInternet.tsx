// ADR-0097: course sentences are hosted; when one is not on the device and there is no connection, a screen says so in one
// calm line (rule 11: no alarm, no spinner that never ends) and offers to try again. The learner's own data is untouched.
import { EmptyState } from './EmptyState';
import { useI18n } from '../../state/i18n';

export function NeedsInternet({ onRetry, failed = false }: { onRetry?: () => void; /** there is a connection, the page itself failed */ failed?: boolean }) {
  const { t } = useI18n();
  return (
    <div role="status" data-testid="needs-internet">
      <EmptyState>{t(failed ? 'offline.failed' : 'offline.needs')}</EmptyState>
      {onRetry && (
        <p style={{ textAlign: 'center' }}>
          <button type="button" className="btn btn-secondary" onClick={onRetry} data-testid="needs-internet-retry">
            {t('offline.retry')}
          </button>
        </p>
      )}
    </div>
  );
}
