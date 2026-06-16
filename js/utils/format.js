// format.js — small display helpers.

/** Format a score with an explicit sign for positives (e.g. +5, -3, 0). */
export function signed(n) {
  if (n > 0) return `+${n}`;
  return String(n);
}

/** Pluralize: count(1,'point') -> "1 point", count(3,'point') -> "3 points". */
export function count(n, noun) {
  return `${n} ${noun}${n === 1 ? '' : 's'}`;
}

/** Clamp a number into [min, max]. */
export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

/** Ordinal suffix: 1 -> "1st", 2 -> "2nd", 11 -> "11th". */
export function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
