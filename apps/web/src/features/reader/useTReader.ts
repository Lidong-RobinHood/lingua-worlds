// The Reader, word sheet, dictation and word-inbox strings (ADR-0097): loaded with those screens, not at start-up.
import { loadReaderCatalog } from '../../i18n';
import { readerEn, type ReaderKey } from '../../i18n/reader';
import { makeUsePart } from '../../state/tPart';

export type { ReaderKey };
export const useTReader = makeUsePart<ReaderKey>(readerEn, loadReaderCatalog);
