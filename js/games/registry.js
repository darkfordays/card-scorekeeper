// registry.js — game definitions live here.
//
// GAME DEFINITION INTERFACE (every js/games/<name>.js default-exports this shape):
// {
//   id: string,            // unique slug, e.g. 'hearts'
//   name: string,          // display name
//   emoji: string,         // one glyph for the picker, e.g. '♥'
//   blurb: string,         // one-line description
//   minPlayers: number,
//   maxPlayers: number,
//   objective: 'low' | 'high',   // does the LOWEST or HIGHEST total win?
//   targetScore: number | null,  // game suggests ending when a total reaches this; null = open-ended
//   hint: string,                // help text shown on the round-entry form
//   // Validate one round of raw numeric scores keyed by playerId.
//   // Return { ok: true } or { ok: false, message: string }.
//   validate(scoreMap, players): { ok: boolean, message?: string }
// }

const games = new Map();

export function registerGame(def) {
  games.set(def.id, def);
}

export function getGame(id) {
  return games.get(id) || games.get('generic');
}

export function allGames() {
  return [...games.values()];
}
