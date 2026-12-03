// ROADMAP M5 "rate limiter": a client-side, per-provider sliding window plus a cool-down after a 429.
// Deterministic: time comes from the injected Clock. Values: PROVIDER_RATE_LIMIT (spec-silent, owner may tune).
import { PROVIDER_RATE_LIMIT } from '../config/defaults';
import type { Clock } from '../ports/platform';
import type { CallThrottle } from '../prompts/runner';

export class RateLimiter implements CallThrottle {
  private readonly calls = new Map<string, number[]>();
  private readonly coolUntil = new Map<string, number>();

  constructor(
    private readonly clock: Clock,
    private readonly cfg: { perMinute: number; cooldownSecAfter429: number } = PROVIDER_RATE_LIMIT,
  ) {}

  private now(): number {
    return this.clock.now().getTime();
  }

  tryAcquire(providerId: string): boolean {
    const t = this.now();
    if ((this.coolUntil.get(providerId) ?? 0) > t) return false;
    const recent = (this.calls.get(providerId) ?? []).filter((x) => t - x < 60_000);
    if (recent.length >= this.cfg.perMinute) {
      this.calls.set(providerId, recent);
      return false;
    }
    recent.push(t);
    this.calls.set(providerId, recent);
    return true;
  }

  onRateLimited(providerId: string): void {
    this.coolUntil.set(providerId, this.now() + this.cfg.cooldownSecAfter429 * 1000);
  }

  /** Seconds until the provider can be called again (0 = now). */
  waitSec(providerId: string): number {
    const t = this.now();
    const cool = Math.max(0, (this.coolUntil.get(providerId) ?? 0) - t);
    const recent = (this.calls.get(providerId) ?? []).filter((x) => t - x < 60_000);
    const window = recent.length >= this.cfg.perMinute ? 60_000 - (t - recent[0]!) : 0;
    return Math.ceil(Math.max(cool, window) / 1000);
  }
}
