// UI_SPEC §3.16 Appearance (M3 subset): world (follow the language = each pack's default world, or pin one, or plain),
// light/dark, contrast, motion, mascot on/off, reward sounds (ADR-0048, off by default). Device preferences, applied before first paint on the next start.
import type { AppearancePrefs } from '@lw/core';
import { Pills } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { NEUTRAL, useWorld } from '../../state/world';
import { useServices } from '../../state/services';

const MODES = ['auto', 'light', 'dark'] as const;
const CONTRASTS = ['auto', 'normal', 'high'] as const;
const MOTIONS = ['auto', 'full', 'reduced'] as const;
const MASCOT = ['on', 'off'] as const;
const SFX = ['off', 'on'] as const;

export function Appearance() {
  const { t, lang } = useI18n();
  const w = useWorld();
  const s = useServices();
  const options = ['auto', ...w.worlds.map((x) => x.id), NEUTRAL];
  const worldLabel = (id: string) => (id === 'auto' ? t('appearance.world.auto') : id === NEUTRAL ? t('appearance.world.neutral') : (w.worlds.find((x) => x.id === id)?.name[lang] ?? id));
  const mascotName = w.def?.mascots.find((m) => m.id === w.def?.defaultMascot)?.name ?? '';
  const set = (patch: Partial<AppearancePrefs>) => w.setPrefs(patch);
  return (
    <section className="stack" data-testid="appearance">
      <h2>{t('settings.appearance')}</h2>
      <p>{t('appearance.world')}</p>
      <Pills label={t('appearance.world')} options={options} value={w.prefs.world} onChange={(world) => set({ world })} render={worldLabel} />
      <p className="muted small">{t('appearance.worldHelp')}</p>
      <p>{t('appearance.mode')}</p>
      <Pills<(typeof MODES)[number]> label={t('appearance.mode')} options={MODES} value={w.prefs.mode} onChange={(mode) => set({ mode })} render={(v) => t(`appearance.mode.${v}`)} />
      <p>{t('appearance.contrast')}</p>
      <Pills<(typeof CONTRASTS)[number]> label={t('appearance.contrast')} options={CONTRASTS} value={w.prefs.contrast} onChange={(contrast) => set({ contrast })} render={(v) => t(`appearance.contrast.${v}`)} />
      <p>{t('appearance.motion')}</p>
      <Pills<(typeof MOTIONS)[number]> label={t('appearance.motion')} options={MOTIONS} value={w.prefs.motion} onChange={(motion) => set({ motion })} render={(v) => t(`appearance.motion.${v}`)} />
      <p>{t('appearance.mascot')}</p>
      <Pills<(typeof MASCOT)[number]> label={t('appearance.mascot')} options={MASCOT} value={w.prefs.mascot} onChange={(mascot) => set({ mascot })} render={(v) => (v === 'on' ? t('appearance.mascot.on', { name: mascotName }).trim() : t('appearance.mascot.off'))} />
      <p>{t('appearance.sfx')}</p>
      <Pills<(typeof SFX)[number]>
        label={t('appearance.sfx')}
        options={SFX}
        value={w.prefs.sfx}
        onChange={(sfx) => {
          set({ sfx });
          s.sfx.setEnabled(sfx === 'on');
          if (sfx === 'on') s.sfx.play('correct'); // a sample, on the learner's tap
        }}
        render={(v) => t(`appearance.sfx.${v}`)}
      />
      <p className="muted small">{t('appearance.sfxHelp')}</p>
    </section>
  );
}
