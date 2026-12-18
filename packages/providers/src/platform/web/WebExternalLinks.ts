// ADR-0058 `ExternalLinks` for browsers: opens a corner card's link in a new browsing context, only when the learner
// taps "Open". Nothing is prefetched or embedded, no referrer is sent, and the new page cannot reach back into the app
// (noopener). Anything but an https link is refused. The app itself makes no request for it, so it is not a request-log
// entry: the browser loads the page as if the learner had typed the address.
import { externalUrlOk, type ExternalLinks } from '@lw/core';

export class WebExternalLinks implements ExternalLinks {
  constructor(private readonly openWindow: (url: string, target: string, features: string) => unknown = (u, t, f) => window.open(u, t, f)) {}

  open(url: string): boolean {
    if (!externalUrlOk(url)) return false;
    this.openWindow(url, '_blank', 'noopener,noreferrer');
    return true;
  }
}
