// id.js — collision-resistant short ids (no external deps).

let counter = 0;

/** Generate a short unique id, e.g. "p-l8x2k-3". */
export function uid(prefix = 'id') {
  counter = (counter + 1) % 100000;
  const rand = Math.random().toString(36).slice(2, 7);
  const time = Date.now().toString(36).slice(-4);
  return `${prefix}-${time}${rand}-${counter}`;
}
