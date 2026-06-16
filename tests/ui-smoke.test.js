// ui-smoke.test.js — execute every UI view against a minimal DOM shim so we catch
// runtime/integration errors (bad imports, missing ctx fields) without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';

// --- minimal DOM shim (enough for js/utils/dom.js el()) ---------------------
function makeEl(tag) {
  return {
    tag,
    nodeType: 1,
    className: '',
    style: {},
    dataset: {},
    attributes: {},
    childNodes: [],
    set innerHTML(v) {
      this._html = v;
    },
    get innerHTML() {
      return this._html || '';
    },
    setAttribute(k, v) {
      this.attributes[k] = v;
    },
    addEventListener() {},
    append(...kids) {
      this.childNodes.push(...kids);
    },
    appendChild(k) {
      this.childNodes.push(k);
      return k;
    },
    replaceChildren(...kids) {
      this.childNodes = [...kids];
    },
    querySelector() {
      return null;
    },
  };
}
globalThis.document = {
  createElement: makeEl,
  createTextNode: (t) => ({ nodeType: 3, textContent: String(t) }),
  getElementById: () => makeEl('div'),
};
globalThis.window = { confirm: () => true };

// imports run after the shim is in place (modules only touch document at call time)
const { getGame, allGames } = await import('../js/games/index.js');
const { actions } = await import('../js/state/actions.js');
const { Header } = await import('../js/ui/header.js');
const { GameSelector } = await import('../js/ui/gameSelector.js');
const { PlayerSetup } = await import('../js/ui/playerSetup.js');
const { RoundEntry } = await import('../js/ui/roundEntry.js');
const { Controls } = await import('../js/ui/controls.js');
const { Scoreboard } = await import('../js/ui/scoreboard.js');
const { Standings } = await import('../js/ui/standings.js');
const { WinnerBanner } = await import('../js/ui/winnerBanner.js');

const playing = {
  gameId: 'hearts',
  players: [
    { id: 'p1', name: 'Ada' },
    { id: 'p2', name: 'Linus' },
  ],
  rounds: [
    { id: 'r1', scores: { p1: 5, p2: 8 } },
    { id: 'r2', scores: { p1: 13, p2: 0 } },
  ],
  finished: false,
};
const finished = { ...playing, finished: true };
const empty = { gameId: 'generic', players: [], rounds: [], finished: false };

function ctxFor(state) {
  return { dispatch: () => {}, actions, game: getGame(state.gameId), games: allGames() };
}

const views = { Header, GameSelector, PlayerSetup, RoundEntry, Controls, Scoreboard, Standings, WinnerBanner };

for (const [name, View] of Object.entries(views)) {
  test(`${name} renders for a game in progress`, () => {
    const node = View(playing, ctxFor(playing));
    assert.equal(node.nodeType, 1, `${name} should return an element`);
  });
  test(`${name} renders for an empty/new game`, () => {
    const node = View(empty, ctxFor(empty));
    assert.equal(node.nodeType, 1);
  });
}

test('WinnerBanner renders the celebration when finished', () => {
  const node = WinnerBanner(finished, ctxFor(finished));
  assert.equal(node.nodeType, 1);
});

test('every game id resolves and is selectable', () => {
  for (const g of allGames()) {
    assert.equal(getGame(g.id).id, g.id);
  }
  assert.equal(getGame('does-not-exist').id, 'generic', 'unknown id falls back to generic');
});
