// spades.js — Spades. Bid your tricks; partnerships common but scored per-player here.
// Copy generic.js to add a new game (see registry.js for the full interface).

/** @type {import('./registry.js')} game definition */
const spades = {
  id: 'spades',
  name: 'Spades',
  emoji: '♠',
  blurb: 'Bid the tricks you’ll take, then make them. Hit the target total to win.',
  minPlayers: 2,
  maxPlayers: 4,
  objective: 'high',
  targetScore: 500,
  hint: 'Made your bid: bid×10, +1 per overtrick (bag). Set: −bid×10. Every 10 bags: −100.',

  validate(scoreMap, players) {
    for (const p of players) {
      const v = scoreMap[p.id];
      if (v === '' || v == null || Number.isNaN(Number(v))) {
        return { ok: false, message: `Enter a number for ${p.name}.` };
      }
    }
    return { ok: true };
  },
};

export default spades;
