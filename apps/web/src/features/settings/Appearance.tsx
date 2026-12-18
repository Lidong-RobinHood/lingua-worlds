// UI_SPEC §3.16 (ADR-0048 addendum, owner decision 3 Dec 2026): one coherent look for everyone. The world follows the
// language, dark mode / contrast / reduced motion follow the phone; the only choice left is sound effects (on by default
// since ADR-0080, owner 16 Dec 2026; the learner's own choice is remembered). ADR-0085 (owner 18 Dec 2026): day train,
// night train or Auto (follow the phone) — the same choice as the Journal's sun/moon button.
import { ModeChoice } from '../../ui/components/ModeToggle';
import { Pills } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useWorld } from '../../state/world';
import { useServices } from '../../state/services';

const SFX = ['off', 'on'] as const;

export function Appearance() {
  const { t } = useI18n();
  const w = useWorld();
  const s = useServices();
  return (
    <section className="stack" data-testid="appearance">
      <h2 className="section-title">{t('mode.label')}</h2>
      <ModeChoice />
      <h2 className="section-title">{t('appearance.sfx')}</h2>
      <Pills<(typeof SFX)[number]>
        variant="seg"
        label={t('appearance.sfx')}
        options={SFX}
        value={w.prefs.sfx}
        onChange={(sfx) => {
          w.setPrefs({ sfx, sfxChosen: true });
          s.sfx.setEnabled(sfx === 'on');
          if (sfx === 'on') s.sfx.play('correct'); // a sample, on the learner's tap
        }}
        render={(v) => t(`appearance.sfx.${v}`)}
      />
      <p className="muted small">{t('appearance.sfxHelp')}</p>
      <p className="muted small">{t('appearance.system')}</p>
    </section>
  );
}
