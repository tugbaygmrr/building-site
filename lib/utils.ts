/** Tiny classname joiner — avoids pulling in clsx for a handful of call sites. */
export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/** Linear interpolation used by the scroll-video smoothing loop. */
export function lerp(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/** Maps a value from one numeric range onto another, clamped at the edges. */
export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
) {
  const t = clamp((value - inMin) / (inMax - inMin), 0, 1);
  return outMin + t * (outMax - outMin);
}

export const isBrowser = typeof window !== "undefined";

export function prefersReducedMotion() {
  if (!isBrowser) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Coarse pointer ⇒ treat as touch/mobile for animation budgeting. */
export function isTouchDevice() {
  if (!isBrowser) return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

/**
 * Heuristic for devices that should not run the scroll-scrubbed video:
 * few cores, no hardware concurrency info, or a data-saver connection.
 */
export function isLowPowerDevice() {
  if (!isBrowser) return false;
  const cores = navigator.hardwareConcurrency ?? 4;
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType && /2g/.test(conn.effectiveType)) return true;
  return cores <= 2;
}

/** Pads a 1-based index to `01`, `02`, … for editorial numbering. */
export function pad(n: number) {
  return String(n).padStart(2, "0");
}
