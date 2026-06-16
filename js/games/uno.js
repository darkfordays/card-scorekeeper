// uno.js — UNO. The hand winner scores the value of everyone else’s leftover cards.
// Copy generic.js to add a new game (see registry.js for the full interface).

/** @type {import('./registry.js')} game definition */
const uno = {
  id: 'uno',
  name: 'UNO',
  emoji: '🔴',
  blurb: 'Empty your hand first and score everyone else’s leftover cards. First to 500 wins.',
  minPlayers: 2,
  maxPlayers: 10,
  objective: 'high',
  targetScore: 500,
  hint: 'The hand winner scores everyone else’s leftover card values; first to 500 wins.',

  validate(scoreMap, players) {
    for (const p of players) {
      const v = scoreMap[p.id];
      if (v === '' || v == null || Number.isNaN(Number(v))) {
        return { ok: false, message: `Enter a number for ${p.name}.` };
      }
      if (Number(v) < 0) {
        return { ok: false, message: `${p.name}: score can’t be negative.` };
      }
    }
    return { ok: true };
  },
};

export default uno;
