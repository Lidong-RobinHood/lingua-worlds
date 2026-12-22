// UI_SPEC §3.5 (M3): the reader route (`#/read/:id`): finds the text among the reader list's texts and shows it in the
// shared reader view (tap-lookup, reading aids, audio, translation, culture note; ReaderView.tsx).
import { Screen, Skeleton } from '../../ui/components/Screen';
import { useI18n } from '../../state/i18n';
import { useNav } from '../../state/router';
import { ReaderView } from './ReaderView';
import { sourceKey, useReaderLang, useReaderTexts } from './shared';

export function Reader({ textId, query }: { textId: string; query: Record<string, string> }) {
  const { t } = useI18n();
  const nav = useNav();
  const lang = useReaderLang(query.lang);
  const { entry, texts } = useReaderTexts(lang, textId);
  const text = texts?.find((x) => x.id === textId);
  const back = () => nav.go(`/read?lang=${encodeURIComponent(lang ?? '')}`);
  if (!entry || !texts) return <Skeleton label={t('common.loading')} />;
  if (!text)
    return (
      <Screen title={t('reader.title')} back={{ label: t('common.back'), onClick: back }}>
        <p>{t('reader.notFound')}</p>
      </Screen>
    );
  return <ReaderView key={text.id} entry={entry} text={text} title={t(sourceKey(text))} back={{ label: t('common.back'), onClick: back }} />;
}
