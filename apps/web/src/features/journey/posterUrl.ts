// ADR-0106: the address of a place's painted poster (`pictures/<lang>/<file>` next to the app); undefined when the place has none.
import type { PackPlace } from '@lw/core';
import type { Services } from '../../state/services';

export const posterUrl = (_s: Services, lang: string, of: Pick<PackPlace, 'picture'> | undefined): string | undefined =>
  of?.picture && `./pictures/${lang}/${of.picture}`;
