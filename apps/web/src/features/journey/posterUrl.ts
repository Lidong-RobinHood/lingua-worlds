// ADR-0106: the address of a place's painted poster (`pictures/<lang>/<file>` next to the app); undefined when the place has none.
import type { PackPlace } from '@lw/core';
import type { Services } from '../../state/services';

export const posterUrl = (s: Pick<Services, 'page'>, lang: string, place: Pick<PackPlace, 'picture'> | undefined): string | undefined => {
  const path = place?.picture && `pictures/${lang}/${place.picture}`;
  return path ? (s.page?.assetUrl(path) ?? `./${path}`) : undefined;
};
