// The ONLY network path (ARCHITECTURE A7, PRIVACY P7): every request is appended to the local request log.
import type { CoreRepo, Http, HttpRequest, HttpResponse } from '@lw/core';

type FetchFn = typeof fetch;

function bytesOf(body: HttpRequest['body']): number {
  if (body === undefined) return 0;
  if (typeof body === 'string') return new TextEncoder().encode(body).length;
  return body.size;
}

export class FetchHttp implements Http {
  constructor(
    private readonly core: Pick<CoreRepo, 'appendRequestLog'>,
    private readonly fetchFn: FetchFn = (...a) => fetch(...a),
    private readonly now: () => number = () => Date.now(),
    /** Settings → Privacy → "Keep a network log" (`requestLogEnabled`, default true). */
    private readonly logEnabled: () => Promise<boolean> = async () => true,
  ) {}

  async request(req: HttpRequest): Promise<HttpResponse> {
    const ts = this.now();
    const origin = new URL(req.url).origin;
    const log = async (status: number | 'error') => {
      if (!(await this.logEnabled())) return;
      await this.core.appendRequestLog({ ts, ...(req.providerId ? { providerId: req.providerId } : {}), purpose: req.purpose, origin, method: req.method, bytesOut: bytesOf(req.body), status });
    };
    let res: Response;
    try {
      res = await this.fetchFn(req.url, {
        method: req.method,
        ...(req.headers ? { headers: req.headers } : {}),
        ...(req.body !== undefined ? { body: req.body as BodyInit } : {}),
        ...(req.signal ? { signal: req.signal as AbortSignal } : {}),
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
    } catch (e) {
      await log('error');
      throw e;
    }
    await log(res.status);
    const headers: Record<string, string> = {};
    res.headers.forEach((v, k) => (headers[k] = v));
    return { status: res.status, ok: res.ok, headers, text: () => res.text(), json: <T>() => res.json() as Promise<T>, blob: () => res.blob() };
  }
}
