/**
 * Runtime invariant collector for automated testing.
 *
 * Game code calls `record(rule, detail)` whenever it detects a
 * programming violation (e.g. sprite sunk into ground, hit registered
 * outside attack range, banner stacked). This collector buffers the
 * violations and exposes them through the `window.__GAME__` debug
 * bridge so the Playwright harness can fail when they occur.
 *
 * Violations are recorded, never thrown — the game keeps running so
 * screenshot / video capture can still proceed even when bugs fire.
 */
export class InvariantCollector {
  private readonly violations: Violation[] = [];
  /** Per-rule counter so the test harness can see *how often* a rule fires. */
  private readonly counts = new Map<string, number>();

  record(rule: string, detail: string): void {
    this.counts.set(rule, (this.counts.get(rule) ?? 0) + 1);
    // Cap per-rule history to avoid unbounded growth during long runs.
    if (this.violations.length < 500) {
      this.violations.push({ rule, detail, t: performance.now() });
    }
  }

  /** Drain violations (callers usually want each violation once). */
  snapshot(): Violation[] {
    const out = this.violations.slice();
    this.violations.length = 0;
    return out;
  }

  /** Cumulative counts since the collector was created. */
  counts_(): Record<string, number> {
    return Object.fromEntries(this.counts);
  }

  reset(): void {
    this.violations.length = 0;
    this.counts.clear();
  }
}

export interface Violation {
  rule: string;
  detail: string;
  t: number;
}