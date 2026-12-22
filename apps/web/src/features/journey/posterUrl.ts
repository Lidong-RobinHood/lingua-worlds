// ADR-0106: the address of a painted picture of a place or of the guide (`pictures/<lang>/<file>` next to the app); undefined when there is none.
import type { PackPlace } from '@lw/core';
import type { Services } from '../../state/services';

export const posterUrl = (s: Pick<Services, 'page'>, lang: string, of: Pick<PackPlace, 'picture'> | undefined): string | undefined => {
  const path = of?.picture && `pictures/${lang}/${of.picture}`;
  return path ? (s.page?.assetUrl(path) ?? `./${path}`) : undefined;
};
