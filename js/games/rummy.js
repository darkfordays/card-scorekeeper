// rummy.js — Rummy. Each round you take penalty points for cards left in hand; lowest total wins.
// Copy generic.js to add a new game (see registry.js for the full interface).

/** @type {import('./registry.js')} game definition */
const rummy = {
  id: 'rummy',
  name: 'Rummy',
  emoji: '🂡',
  blurb: 'Meld your cards and go out. Cards stuck in hand cost you — lowest total wins.',
  minPlayers: 2,
  maxPlayers: 6,
  objective: 'low',
  targetScore: 100,
  hint: 'Enter the points left in your hand this round; lowest total wins.',

  validate(scoreMap, players) {
    for (const p of players) {
      const v = scoreMap[p.id];
      if (v === '' || v == null || Number.isNaN(Number(v))) {
        return { ok: false, message: `Enter a number for ${p.name}.` };
      }
      if (Number(v) < 0) {
        return { ok: false, message: `${p.name}: penalty points can’t be negative.` };
      }
    }
    return { ok: true };
  },
};

export default rummy;
