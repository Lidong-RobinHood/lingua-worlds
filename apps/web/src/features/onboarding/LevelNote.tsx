// Learner verification, finding 9: say plainly when a pack's content starts above the level the learner chose (no
// levels are hidden). The range comes from the pack's own data (unit difficulties against its level list).
import { levelIndex, startsAbove } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useContentLevels } from '../../state/contentLevels';
import type { PackEntry } from '../../state/services';

/** `chosen`: the chosen level label; undefined = "just starting" / "not sure" (treated as the first level). */
export function LevelCoverageNote({ entry, chosen }: { entry: PackEntry | undefined; chosen: string | undefined }) {
  const { t } = useI18n();
  const span = useContentLevels(entry);
  const levels = entry?.pack.manifest.levels ?? [];
  const idx = chosen === undefined ? 0 : levelIndex(chosen, levels);
  if (!span || !startsAbove(span, idx)) return null;
  const from = levels[span.from]?.label ?? '';
  const to = levels[span.to]?.label ?? from;
  return (
    <p className="muted small" role="note" data-testid="level-coverage">
      {t('onb.level.coverage', { range: from === to ? from : `${from}–${to}` })}
    </p>
  );
}
