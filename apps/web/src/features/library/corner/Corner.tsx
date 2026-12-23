// UI_SPEC §3.17b Library corner (ADR-0058 Proposed): `#/library/:lang/corner?tab=…`, `/corner/article/:id`,
// `/corner/own/:id`. Tabs News · YouTube · Film & series · Anime (a tab the pack does not fill is hidden); articles open
// in the shared reader view (tap words, reading aids, listen, translation); media cards open their one link in the
// browser only on "Open" (no prefetch, embeds or thumbnails). "Fetch new articles" calls the learner's own AI only on a
// tap, through the AI gate (consent, unlock); without a provider it explains how to set one up and sends nothing.
// Reading and watching only: nothing here writes evidence, cards or mastery. Lazy chunk of the Library screen.
import './corner.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CORNER, articleReaderText, cornerTabs, generatedReaderText, mediaForTab, pickText, readerSegmentsOf, sortByLevel } from '@lw/core';
import type { CornerArticle, CornerArticleRow, CornerMediaCard, CornerNote, CornerTab, PackCorner } from '@lw/core';
import { Screen } from '../../../ui/components/Screen';
import { useProfile } from '../../../state/profile';
import { useNav } from '../../../state/router';
import { useServices, type PackEntry } from '../../../state/services';
import { useTReader } from '../../reader/useTReader';
import { useI18n } from '../../../state/i18n';
import { useAiGate } from '../../ai/AiGate';
import { promptNames, supportLangFor } from '../../ai/context';
import { ReaderView } from '../../reader/ReaderView';
import { Skeleton } from '../parts';
import { useTLib, type TLib } from '../useLibrary';
import { cornerPath, learnerLevelIndex, loadCorner } from './cornerData';

export interface CornerProps {
  entry: PackEntry;
  /** path segments after `corner` */
  rest: string[];
  query: Record<string, string>;
  /** support-language order for glosses */
  order: string[];
  libraryPath: string;
}

const TOPICS = new Set(['places', 'food', 'transport', 'everyday', 'technology', 'seasons', 'culture']);

export default function Corner({ entry, rest, query, order, libraryPath }: CornerProps) {
  const s = useServices();
  const tLib = useTLib();
  const t = useTReader();
  const { profile } = useProfile();
  const nav = useNav();
  const lang = entry.pack.manifest.lang;
  const [corner, setCorner] = useState<PackCorner | undefined>();
  const [failed, setFailed] = useState(false);
  const [own, setOwn] = useState<CornerArticleRow[] | undefined>();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let live = true;
    setFailed(false);
    void Promise.all([loadCorner(entry), s.clips.prepare?.(lang)]).then(
      ([c]) => live && setCorner(c),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [s, entry, lang, tick]);
  useEffect(() => {
    if (!profile) return;
    let live = true;
    void s.corner.list(lang, profile.id).then(
      (rows) => live && setOwn(rows),
      () => live && setOwn([]),
    );
    return () => {
      live = false;
    };
  }, [s, lang, profile, tick]);

  const home = cornerPath.home(lang);
  const backHome = { label: tLib('library.corner.link'), onClick: () => nav.go(home) };
  const [kind, rawId] = rest;
  const id = rawId ? decodeURIComponent(rawId) : undefined;

  if (failed)
    return (
      <Screen title={tLib('library.corner.link')} back={{ label: t('library.link', { lang: entry.pack.manifest.displayName.native ?? lang }), onClick: () => nav.go(libraryPath) }}>
        <div className="card stack" data-testid="corner-failed">
          <p>{tLib('library.failed')}</p>
          <button type="button" className="btn" onClick={() => setTick((n) => n + 1)}>
            {tLib('library.retry')}
          </button>
        </div>
      </Screen>
    );
  if (!corner || !own || !profile) return <Skeleton label={tLib('library.loading')} />;

  if (kind === 'article' && id) {
    const a = corner.articles.find((x) => x.id === id);
    return a ? <ArticleScreen key={a.id} entry={entry} article={a} order={order} back={backHome} /> : <NotFound back={backHome} />;
  }
  if (kind === 'own' && id) {
    const r = own.find((x) => x.id === id);
    return r ? <OwnScreen key={r.id} entry={entry} row={r} back={backHome} /> : <NotFound back={backHome} />;
  }
  return <CornerHome entry={entry} corner={corner} own={own} query={query} order={order} libraryPath={libraryPath} onOwnChanged={() => setTick((n) => n + 1)} />;
}

function NotFound({ back }: { back: { label: string; onClick(): void } }) {
  const tLib = useTLib();
  return (
    <Screen title={tLib('library.corner.link')} back={back}>
      <p data-testid="corner-not-found">{tLib('library.corner.notFound')}</p>
    </Screen>
  );
}

function CornerHome({ entry, corner, own, query, order, libraryPath, onOwnChanged }: { entry: PackEntry; corner: PackCorner; own: CornerArticleRow[]; query: Record<string, string>; order: string[]; libraryPath: string; onOwnChanged(): void }) {
  const tLib = useTLib();
  const t = useTReader();
  const nav = useNav();
  const lang = entry.pack.manifest.lang;
  const tabs = cornerTabs(corner, own.length);
  const tab: CornerTab = (tabs as string[]).includes(query.tab ?? '') ? (query.tab as CornerTab) : (tabs[0] ?? 'news');
  const go = (k: CornerTab) => nav.go(cornerPath.home(lang, k === tabs[0] ? '' : `?tab=${k}`), { replace: true });
  return (
    <Screen title={tLib('library.corner.link')} back={{ label: t('library.link', { lang: entry.pack.manifest.displayName.native ?? lang }), onClick: () => nav.go(libraryPath) }}>
      <div className="stack corner-view" data-testid="corner">
        <p className="muted">{tLib('library.corner.intro')}</p>
        {tabs.length > 1 && (
          <div role="group" aria-label={tLib('library.corner.tabs')} className="corner-tabs">
            {tabs.map((k) => (
              <button key={k} type="button" className="lib-chip" aria-pressed={tab === k} onClick={() => go(k)} data-testid={`corner-tab-${k}`}>
                {tLib(`library.corner.tab.${k}`)}
              </button>
            ))}
          </div>
        )}
        {tab === 'news' ? <NewsTab entry={entry} corner={corner} own={own} order={order} onOwnChanged={onOwnChanged} /> : <MediaTab entry={entry} cards={mediaForTab(corner, tab)} order={order} focusId={query.card} />}
      </div>
    </Screen>
  );
}

function Labels({ items }: { items: (string | false | undefined)[] }) {
  return (
    <p className="corner-labels small">
      {items.filter(Boolean).map((x, i) => (
        <span key={i} className="corner-label">
          {x}
        </span>
      ))}
    </p>
  );
}

const topicLabel = (tLib: TLib, topic: string | undefined) => (topic && TOPICS.has(topic) ? tLib(`library.corner.topic.${topic}` as 'library.corner.topic.food') : undefined);

function NewsTab({ entry, corner, own, order, onOwnChanged }: { entry: PackEntry; corner: PackCorner; own: CornerArticleRow[]; order: string[]; onOwnChanged(): void }) {
  const s = useServices();
  const tLib = useTLib();
  const nav = useNav();
  const pack = entry.pack;
  const lang = pack.manifest.lang;
  const tl = pack.manifest.bcp47;
  const show = (x: string) => pack.text.typography.display(x);
  const articles = useMemo(() => sortByLevel(corner.articles, pack.manifest.levels), [corner, pack]);
  const [status, setStatus] = useState('');
  const remove = async (r: CornerArticleRow) => {
    await s.corner.remove(lang, r.id);
    setStatus(tLib('library.corner.deleted'));
    onOwnChanged();
  };
  return (
    <>
      {articles.length > 0 && (
        <section className="stack" aria-labelledby="corner-shipped">
          <h2 id="corner-shipped" className="lib-level-heading">
            {tLib('library.corner.shipped')}
          </h2>
          <ul className="lib-list">
            {articles.map((a, i) => {
              const g = pickText(a.title.gloss, order);
              return (
                <li key={a.id} className="lib-card corner-card" style={{ ['--i' as string]: i }}>
                  <button type="button" className="corner-card-main" onClick={() => nav.go(cornerPath.article(lang, a.id))} data-testid="corner-article">
                    <span className="corner-card-title tl" lang={tl}>
                      {show(a.title.text)}
                    </span>
                    {g && (
                      <span className="small muted" lang={g.lang}>
                        {g.text}
                      </span>
                    )}
                    <Labels items={[tLib('library.corner.level', { level: a.level }), topicLabel(tLib, a.topic)]} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <FetchPanel entry={entry} corner={corner} onFetched={onOwnChanged} />
      {own.length > 0 && (
        <section className="stack" aria-labelledby="corner-own">
          <h2 id="corner-own" className="lib-level-heading">
            {tLib('library.corner.own')}
          </h2>
          <p className="muted small">{tLib('library.corner.ownHelp')}</p>
          <ul className="lib-list">
            {own.map((r, i) => {
              const g = pickText(r.title.gloss, order);
              return (
                <li key={r.id} className="lib-card corner-card corner-card--own" style={{ ['--i' as string]: i }}>
                  <button type="button" className="corner-card-main" onClick={() => nav.go(cornerPath.own(lang, r.id))} data-testid="corner-own">
                    <span className="corner-card-title tl" lang={tl}>
                      {show(r.title.text)}
                    </span>
                    {g && (
                      <span className="small muted" lang={g.lang}>
                        {g.text}
                      </span>
                    )}
                    <Labels items={[tLib('library.corner.ownBadge'), tLib('library.corner.level', { level: r.level }), r.topic]} />
                  </button>
                  <button type="button" className="btn corner-delete" aria-label={tLib('library.corner.deleteLabel', { title: show(r.title.text) })} onClick={() => void remove(r)} data-testid="corner-own-delete">
                    {tLib('library.corner.delete')}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}

function FetchPanel({ entry, corner, onFetched }: { entry: PackEntry; corner: PackCorner; onFetched(): void }) {
  const s = useServices();
  const tLib = useTLib();
  const { lang: uiLang } = useI18n();
  const nav = useNav();
  const { profile, langs } = useProfile();
  const gate = useAiGate();
  const pack = entry.pack;
  const lang = pack.manifest.lang;
  const levels = pack.manifest.levels.map((l) => l.label);
  const mine = learnerLevelIndex(pack.manifest.levels, langs.find((l) => l.lang === lang)?.selfRatedLevel);
  const [level, setLevel] = useState(levels[mine ?? 0] ?? '');
  const [topic, setTopic] = useState('');
  const [note, setNote] = useState<'none' | 'failed' | 'done' | undefined>();
  const [made, setMade] = useState(0);
  const topics = useMemo(() => [...new Set(corner.articles.map((a) => a.topic))], [corner]);

  const fetchNew = async () => {
    if (!profile) return;
    setNote(undefined);
    await gate.requestLlm('corner', {
      sends: 'text-and-exercise',
      onNone: () => setNote('none'),
      run: async (chain) => {
        const supportLang = supportLangFor(pack, uiLang);
        const out = await s.corner.fetch(chain, lang, profile.id, {
          names: promptNames(pack, supportLang),
          variety: pack.ai?.varietyRule ?? pack.manifest.bcp47,
          levelLabel: level,
          count: CORNER.fetchCount,
          topics,
          ...(topic.trim() ? { topic: topic.trim() } : {}),
          supportLang,
        });
        if (!out.ok) return setNote('failed');
        setMade(out.rows.length);
        setNote('done');
        onFetched();
      },
    });
  };

  return (
    <section className="card stack corner-fetch" aria-labelledby="corner-fetch-title" data-testid="corner-fetch">
      <h2 id="corner-fetch-title" className="corner-fetch-title">
        <span aria-hidden="true">✦ </span>
        {tLib('library.corner.fetchTitle')}
      </h2>
      <p className="small muted">{tLib('library.corner.fetchHelp', { n: CORNER.fetchCount })}</p>
      <div className="corner-fetch-fields">
        <label className="corner-field">
          <span className="small">{tLib('library.corner.fetchLevel')}</span>
          <select value={level} onChange={(e) => setLevel(e.target.value)} data-testid="corner-fetch-level">
            {levels.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="corner-field corner-field--grow">
          <span className="small">{tLib('library.corner.fetchTopic')}</span>
          <input type="text" value={topic} maxLength={CORNER.topicMaxChars} placeholder={tLib('library.corner.fetchTopicHint')} onChange={(e) => setTopic(e.target.value)} data-testid="corner-fetch-topic" />
        </label>
      </div>
      <button type="button" className="btn btn-primary" disabled={gate.busy} onClick={() => void fetchNew()} data-testid="corner-fetch-go">
        {gate.busy ? tLib('library.corner.fetching') : tLib('library.corner.fetch')}
      </button>
      <div role="status" aria-live="polite">
        {note === 'none' && (
          <div className="corner-note stack" data-testid="corner-no-provider">
            <p>{tLib('library.corner.noProvider')}</p>
            <button type="button" className="lib-link" onClick={() => nav.go('/settings/ai')} data-testid="corner-ai-settings">
              {tLib('library.corner.aiSettings')} <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
        {note === 'failed' && <p className="corner-note">{tLib('library.corner.fetchFailed')}</p>}
        {note === 'done' && <p className="corner-note">{tLib('library.corner.fetched', { n: made })}</p>}
      </div>
      {gate.gate}
    </section>
  );
}

const hostOf = (url: string) => /^https:\/\/([^/?#]+)/i.exec(url)?.[1]?.replace(/^www\./i, '') ?? '';

function MediaTab({ entry, cards, order, focusId }: { entry: PackEntry; cards: CornerMediaCard[]; order: string[]; focusId?: string }) {
  const sorted = useMemo(() => sortByLevel(cards, entry.pack.manifest.levels), [cards, entry]);
  return (
    <ul className="lib-list corner-media-list">
      {sorted.map((m, i) => (
        <MediaCard key={m.id} entry={entry} card={m} order={order} index={i} focused={m.id === focusId} />
      ))}
    </ul>
  );
}

function MediaCard({ entry, card, order, index, focused }: { entry: PackEntry; card: CornerMediaCard; order: string[]; index: number; focused: boolean }) {
  const s = useServices();
  const tLib = useTLib();
  const pack = entry.pack;
  const tl = pack.manifest.bcp47;
  const show = (x: string) => pack.text.typography.display(x);
  const ref = useRef<HTMLLIElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (focused) ref.current?.scrollIntoView?.({ block: 'center' });
  }, [focused]);
  const desc = pickText(card.description, order);
  const why = pickText(card.why, order);
  const translated = pickText(card.title.translated, order);
  const host = hostOf(card.url);
  const title = show(card.title.original);
  // the button says what the link opens (ADR-0058 decision 1): trailer, official site, more to read, or the channel
  const action = card.linkKind ? tLib(`library.corner.link.${card.linkKind}`) : tLib('library.corner.open');
  return (
    <li ref={ref} className={`lib-card corner-media${focused ? ' is-focused' : ''}`} style={{ ['--i' as string]: index }} data-testid="corner-media" data-id={card.id}>
      <div className="corner-media-body stack">
        <Labels items={[tLib(`library.corner.kind.${card.kind}`), tLib('library.corner.level', { level: card.level })]} />
        <h3 className="corner-media-title">
          <span className="tl" lang={tl}>
            {title}
          </span>
          {card.title.romanised && <span className="corner-media-roman small muted">{card.title.romanised}</span>}
          {translated && (
            <span className="corner-media-roman small muted" lang={translated.lang}>
              {translated.text}
            </span>
          )}
        </h3>
        {card.creator && <p className="small muted">{tLib(card.creatorEtAl ? 'library.corner.byEtAl' : 'library.corner.by', { creator: card.creator })}</p>}
        {desc && <p lang={desc.lang}>{desc.text}</p>}
        {why && (
          <p className="corner-why" lang={why.lang}>
            <strong>{tLib('library.corner.why')}: </strong>
            {why.text}
          </p>
        )}
        <details className="corner-phrases">
          <summary>{tLib('library.corner.phrases')}</summary>
          <p className="small muted">{tLib('library.corner.phrasesHelp')}</p>
          <ul className="corner-phrase-list">
            {card.phrases.map((p, k) => {
              const g = pickText(p.gloss, order);
              return (
                <li key={k}>
                  <span className="tl" lang={tl}>
                    {show(p.text)}
                  </span>
                  {g && (
                    <span className="small muted" lang={g.lang}>
                      {g.text}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
        <div className="corner-open">
          <button
            type="button"
            className="btn btn-primary"
            aria-label={card.linkKind ? tLib('library.corner.linkLabel', { action, title, host }) : tLib('library.corner.openLabel', { title, host })}
            onClick={() => setFailed(!s.links.open(card.url))}
            data-testid="corner-media-open"
            data-link-kind={card.linkKind}
          >
            {action} <span aria-hidden="true">↗</span>
          </button>
          <span className="small muted">{tLib('library.corner.opensOn', { host })}</span>
        </div>
        {failed && (
          <p className="corner-note small" role="status">
            {tLib('library.corner.openFailed')}
          </p>
        )}
        <p className="small muted">
          {tLib('library.corner.checked', { date: card.checked })} · {tLib('library.corner.aiDrafted')}
        </p>
      </div>
    </li>
  );
}

function Notes({ notes, order, tl, show }: { notes: CornerNote[]; order: string[]; tl: string; show(x: string): string }) {
  const tLib = useTLib();
  if (!notes.length) return null;
  return (
    <section className="card stack corner-notes" aria-labelledby="corner-notes-title">
      <h2 id="corner-notes-title" className="corner-section-title">
        {tLib('library.corner.notes')}
      </h2>
      <dl className="corner-dl">
        {notes.map((n, i) => {
          const g = pickText(n.note, order);
          return (
            <div key={i} className="corner-dl-row">
              <dt className="tl" lang={tl}>
                {show(n.tl)}
              </dt>
              <dd lang={g?.lang}>{g?.text}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

function Questions({ items, tl, show }: { items: { prompt: string; promptGloss?: { lang: string; text: string }; answer: string }[]; tl: string; show(x: string): string }) {
  const tLib = useTLib();
  if (!items.length) return null;
  return (
    <section className="card stack corner-questions" aria-labelledby="corner-q-title" data-testid="corner-questions">
      <h2 id="corner-q-title" className="corner-section-title">
        {tLib('library.corner.questions')}
      </h2>
      <p className="small muted">{tLib('library.corner.questionsHelp')}</p>
      <ol className="corner-q-list">
        {items.map((q, i) => (
          <li key={i} className="stack">
            <span className="tl" lang={tl}>
              {show(q.prompt)}
            </span>
            {q.promptGloss && (
              <span className="small muted" lang={q.promptGloss.lang}>
                {q.promptGloss.text}
              </span>
            )}
            <details>
              <summary>{tLib('library.corner.showAnswer')}</summary>
              <p className="tl" lang={tl}>
                {show(q.answer)}
              </p>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ArticleScreen({ entry, article, order, back }: { entry: PackEntry; article: CornerArticle; order: string[]; back: { label: string; onClick(): void } }) {
  const tLib = useTLib();
  const pack = entry.pack;
  const text = useMemo(() => articleReaderText(article, pack.corner?.sentenceSeparator ?? ' '), [article, pack]);
  const tl = pack.manifest.bcp47;
  const show = (x: string) => pack.text.typography.display(x);
  return (
    <ReaderView
      entry={entry}
      text={text}
      title={tLib('library.corner.link')}
      back={back}
      practice={false}
      paragraphs
      before={<Labels items={[tLib('library.corner.level', { level: article.level }), topicLabel(tLib, article.topic), tLib('library.corner.aiDrafted')]} />}
      after={
        <>
          <Notes notes={article.notes} order={order} tl={tl} show={show} />
          <Questions items={article.questions.map((q) => ({ prompt: q.prompt.text, answer: q.answer.text, ...(pickText(q.prompt.gloss, order) ? { promptGloss: pickText(q.prompt.gloss, order)! } : {}) }))} tl={tl} show={show} />
        </>
      }
    />
  );
}

function OwnScreen({ entry, row, back }: { entry: PackEntry; row: CornerArticleRow; back: { label: string; onClick(): void } }) {
  const tLib = useTLib();
  const pack = entry.pack;
  const text = useMemo(() => generatedReaderText(row, pack.corner?.sentenceSeparator ?? ' '), [row, pack]);
  // a pack that taps by build-time tokens has none for text written on the device: say so instead of a silent gap
  const noTaps = useMemo(() => readerSegmentsOf(pack, text).length === 0, [pack, text]);
  const tl = pack.manifest.bcp47;
  const show = (x: string) => pack.text.typography.display(x);
  return (
    <ReaderView
      entry={entry}
      text={text}
      title={tLib('library.corner.link')}
      back={back}
      practice={false}
      paragraphs
      before={
        <>
          <Labels items={[tLib('library.corner.ownBadge'), tLib('library.corner.level', { level: row.level }), row.topic]} />
          {noTaps && (
            <p className="small muted" data-testid="corner-no-taps">
              {tLib('library.corner.noTapWords')}
            </p>
          )}
        </>
      }
      after={
        <>
          <Notes notes={row.notes} order={[row.supportLang]} tl={tl} show={show} />
          <Questions items={row.questions} tl={tl} show={show} />
        </>
      }
    />
  );
}
