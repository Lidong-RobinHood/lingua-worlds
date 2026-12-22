// ADR-0106: the address of a place's painted poster (`pictures/<lang>/<file>` next to the app); undefined when the place has none.
import type { PackPlace } from '@lw/core';
import type { Services } from '../../state/services';

export const posterUrl = (_s: Services, lang: string, place: Pick<PackPlace, 'picture'> | undefined): string | undefined =>
  place?.picture && `./pictures/${lang}/${place.picture}`;
