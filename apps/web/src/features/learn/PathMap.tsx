// UI_SPEC §3.18 Path (ADR-0048): a view of the engine's curriculum order, never a second scheduler. Units in
// curriculum order are grouped into steps (nodes) and chapters; node states use the honest-mastery fold (new · learning
// · mastered · needs refresh). Nothing is locked. "Continue" and every node start a normal MIXED session (ALGORITHMS
// §8.1 rule 6: single-topic lessons never count for mastery, so the path does not offer them); far nodes offer
// "Test me out of this" through the existing challenge route (§26.2). Trial packs are not on the path.
import { useEffect, useMemo, useState } from 'react';
import { introOf } from '@lw/core';
import type { ContentUnitRow, UnitMasteryState } from '@lw/core';
import { Pills, Screen, Sheet, Skeleton } from '../../ui/components/Screen';
import { Icon } from '../../ui/components/Icon';
import { MascotSlot } from '../../ui/components/Mascot';
import { useI18n } from '../../state/i18n';
import { useProfile } from '../../state/profile';
import { useNav } from '../../state/router';
import { useServices } from '../../state/services';
import { useWorld, useWorldLang } from '../../state/world';
import type { MessageKey } from '../../i18n';

/** Display grouping only (not an engine parameter): units per node and nodes per chapter. */
const PER_NODE = 8;
const PER_CHAPTER = 5;
/** the winding offsets of the nodes (px), repeating */
const WIND = [0, 44, 72, 44, 0, -44, -72, -44];

type Unit = { row: ContentUnitRow; state: UnitMasteryState };
interface Node {
  n: number;
  units: Unit[];
  state: UnitMasteryState;
  band: [number, number];
}

export function nodeState(units: readonly { state: UnitMasteryState }[]): UnitMasteryState {
  if (units.some((u) => u.state === 'needs-refresh')) return 'needs-refresh';
  if (units.length && units.every((u) => u.state === 'mastered')) return 'mastered';
  if (units.some((u) => u.state !== 'new')) return 'learning';
  return 'new';
}

const STATE_KEY: Record<UnitMasteryState, MessageKey> = { new: 'path.state.new', learning: 'path.state.learning', mastered: 'path.state.mastered', 'needs-refresh': 'path.state.refresh' };

export function PathMap({ lang: routeLang }: { lang?: string }) {
  const s = useServices();
  const { t } = useI18n();
  const nav = useNav();
  const w = useWorld();
  const { profile, langs } = useProfile();
  const study = langs.filter((l) => l.enabled && l.role === 'study');
  const lang = study.find((l) => l.lang === routeLang)?.lang ?? study.find((l) => l.lang === w.activeLang)?.lang ?? study[0]?.lang;
  useWorldLang(lang);
  const entry = s.packs.find((p) => p.pack.manifest.lang === lang);
  const [units, setUnits] = useState<Unit[] | undefined>();
  const [open, setOpen] = useState<Node | undefined>();

  useEffect(() => {
    if (!profile || !lang) return;
    let live = true;
    setUnits(undefined);
    void s.runner.pathUnits({ profileId: profile.id, lang }).then((u) => live && setUnits(u));
    return () => {
      live = false;
    };
  }, [s, profile, lang]);

  const nodes = useMemo<Node[]>(() => {
    if (!units) return [];
    const out: Node[] = [];
    for (let k = 0; k < units.length; k += PER_NODE) {
      const us = units.slice(k, k + PER_NODE);
      const ds = us.map((u) => u.row.difficulty);
      out.push({ n: out.length + 1, units: us, state: nodeState(us), band: [Math.max(0, Math.floor(Math.min(...ds))), Math.min(100, Math.ceil(Math.max(...ds)))] });
    }
    return out;
  }, [units]);

  if (!profile) return null;
  const name = entry?.pack.manifest.displayName.native ?? lang ?? '';
  const nextNode = nodes.find((x) => x.state !== 'mastered');
  const startMixed = () => lang && nav.go(`/session/new?lang=${encodeURIComponent(lang)}&minutes=5&context=home`);
  const chapters: Node[][] = [];
  for (let k = 0; k < nodes.length; k += PER_CHAPTER) chapters.push(nodes.slice(k, k + PER_CHAPTER));

  return (
    <Screen title={t('path.title')} skin="path">
      {study.length > 1 && <Pills label={t('home.lang')} options={study.map((l) => l.lang)} value={lang} onChange={(l) => nav.go(`/learn/${encodeURIComponent(l)}`, { replace: true })} render={(l) => s.packs.find((p) => p.pack.manifest.lang === l)?.pack.manifest.displayName.native ?? l} />}
      {!lang && <p className="muted">{t('path.none')}</p>}
      {lang && (
        <div className="hero stack">
          <div className="mascot-row">
            <MascotSlot expression="happy" size={56} />
            <p style={{ margin: 0 }}>
              <strong lang={entry?.pack.manifest.bcp47}>{name}</strong>
              <br />
              <span className="muted small">{t('path.help')}</span>
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-wide" onClick={startMixed} data-testid="path-continue">
            ▶ {t('path.continue')}
          </button>
        </div>
      )}
      {lang && !units && <Skeleton label={t('common.loading')} lines={4} />}
      <div className="path" data-testid="path">
        {chapters.map((ch, ci) => (
          <section key={ci} aria-labelledby={`ch-${ci}`}>
            <div className="path-chapter">
              <h2 id={`ch-${ci}`}>{t('path.chapter', { n: ci + 1 })}</h2>
              <span className="small">{t('path.chapterCount', { done: ch.filter((x) => x.state === 'mastered').length, n: ch.length })}</span>
            </div>
            <ol className="path-nodes">
              {ch.map((node) => (
                <li key={node.n} style={{ ['--x' as string]: `${WIND[(node.n - 1) % WIND.length]}px` }}>
                  <button
                    type="button"
                    className="path-node"
                    data-state={node.state}
                    data-next={node === nextNode}
                    data-testid="path-node"
                    aria-label={t('path.node', { n: node.n, state: t(STATE_KEY[node.state]) })}
                    onClick={() => setOpen(node)}
                  >
                    {node.state === 'mastered' ? <Icon name="check" size={28} /> : node.state === 'needs-refresh' ? <Icon name="sparkle" size={26} /> : node === nextNode ? <Icon name="star" size={28} /> : node.n}
                  </button>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {open && entry && (
        <Sheet label={t('path.node', { n: open.n, state: t(STATE_KEY[open.state]) })} onClose={() => setOpen(undefined)} testId="path-sheet"
          actions={
            <>
              <button type="button" className="btn btn-primary btn-wide" onClick={startMixed}>
                ▶ {t('path.practise')}
              </button>
              {open.state !== 'mastered' && (
                <button type="button" className="btn btn-wide" onClick={() => nav.go(`/challenge/${encodeURIComponent(entry.pack.manifest.lang)}/${open.band[0]}-${open.band[1]}`)}>
                  {t('path.testOut')}
                </button>
              )}
            </>
          }
        >
          <h2>{t('path.step', { n: open.n })}</h2>
          <p className="muted small">{t(STATE_KEY[open.state])}</p>
          <ul className="card flush plain" aria-label={t('path.inside')}>
            {open.units.map((u) => {
              const info = introOf(u.row, profile.supportLangs);
              return (
                <li key={u.row.id} className="list-row">
                  <span className="grow">
                    <span lang={entry.pack.manifest.bcp47}>{info.headline}</span>
                    <span className="muted small" lang={info.meaningLang}>
                      {' '}
                      · {info.meaning}
                    </span>
                  </span>
                  <span className="badge" data-state={u.state}>
                    {t(STATE_KEY[u.state])}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="muted small">{t('path.mixedNote')}</p>
        </Sheet>
      )}
    </Screen>
  );
}
