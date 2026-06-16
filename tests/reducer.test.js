// reducer.test.js — state-machine tests for js/state/actions.js
import test from 'node:test';
import assert from 'node:assert/strict';

import { reducer, actions, initialState } from '../js/state/actions.js';

// Thread a list of actions through the reducer starting from initialState.
function run(...acts) {
  return acts.reduce((s, a) => reducer(s, a), initialState);
}
// id of the Nth player in a state
const playerId = (s, i = 0) => s.players[i].id;

test('initialState is a clean generic game', () => {
  assert.equal(initialState.gameId, 'generic');
  assert.deepEqual(initialState.players, []);
  assert.deepEqual(initialState.rounds, []);
  assert.equal(initialState.finished, false);
});

test('addPlayer appends a player with an auto-generated id', () => {
  const s = run(actions.addPlayer('Ann'));
  assert.equal(s.players.length, 1);
  assert.equal(s.players[0].name, 'Ann');
  assert.ok(typeof s.players[0].id === 'string' && s.players[0].id.length > 0);
});

test('addPlayer trims surrounding whitespace from the name', () => {
  const s = run(actions.addPlayer('   Bob  '));
  assert.equal(s.players[0].name, 'Bob');
});

test('addPlayer ignores empty/whitespace-only names', () => {
  const s = run(actions.addPlayer(''), actions.addPlayer('   '));
  assert.equal(s.players.length, 0);
});

test('addPlayer gives distinct ids to distinct players', () => {
  const s = run(actions.addPlayer('Ann'), actions.addPlayer('Bob'));
  assert.equal(s.players.length, 2);
  assert.notEqual(s.players[0].id, s.players[1].id);
});

test('removePlayer removes the player from the roster', () => {
  let s = run(actions.addPlayer('Ann'), actions.addPlayer('Bob'));
  const annId = playerId(s, 0);
  s = reducer(s, actions.removePlayer(annId));
  assert.deepEqual(
    s.players.map((p) => p.name),
    ['Bob']
  );
});

test("removePlayer also strips that pid from every round's scores", () => {
  let s = run(actions.addPlayer('Ann'), actions.addPlayer('Bob'));
  const annId = playerId(s, 0);
  const bobId = playerId(s, 1);
  s = reducer(s, actions.addRound({ [annId]: 5, [bobId]: 7 }));
  s = reducer(s, actions.addRound({ [annId]: 1, [bobId]: 2 }));
  s = reducer(s, actions.removePlayer(annId));

  assert.equal(s.players.length, 1);
  for (const r of s.rounds) {
    assert.equal(annId in r.scores, false);
    assert.equal(r.scores[bobId] !== undefined, true);
  }
});

test('addRound appends a round with an auto-generated id', () => {
  let s = run(actions.addPlayer('Ann'));
  const annId = playerId(s, 0);
  s = reducer(s, actions.addRound({ [annId]: 9 }));
  assert.equal(s.rounds.length, 1);
  assert.ok(typeof s.rounds[0].id === 'string' && s.rounds[0].id.length > 0);
  assert.deepEqual(s.rounds[0].scores, { [annId]: 9 });
});

test('addRound copies the score map (no shared reference)', () => {
  let s = run(actions.addPlayer('Ann'));
  const annId = playerId(s, 0);
  const map = { [annId]: 3 };
  s = reducer(s, actions.addRound(map));
  map[annId] = 999; // mutate caller's object
  assert.equal(s.rounds[0].scores[annId], 3);
});

test('deleteRound removes the round by id', () => {
  let s = run(actions.addPlayer('Ann'));
  const annId = playerId(s, 0);
  s = reducer(s, actions.addRound({ [annId]: 1 }));
  s = reducer(s, actions.addRound({ [annId]: 2 }));
  const firstRoundId = s.rounds[0].id;
  s = reducer(s, actions.deleteRound(firstRoundId));
  assert.equal(s.rounds.length, 1);
  assert.equal(s.rounds[0].scores[annId], 2);
});

test('renamePlayer renames the targeted player only', () => {
  let s = run(actions.addPlayer('Ann'), actions.addPlayer('Bob'));
  const annId = playerId(s, 0);
  s = reducer(s, actions.renamePlayer(annId, 'Annie'));
  assert.deepEqual(
    s.players.map((p) => p.name),
    ['Annie', 'Bob']
  );
});

test('newGame keeps the gameId but clears players and rounds', () => {
  let s = run(actions.setGame('hearts'), actions.addPlayer('Ann'));
  const annId = playerId(s, 0);
  s = reducer(s, actions.addRound({ [annId]: 5 }));
  s = reducer(s, actions.newGame());
  assert.equal(s.gameId, 'hearts');
  assert.deepEqual(s.players, []);
  assert.deepEqual(s.rounds, []);
  assert.equal(s.finished, false);
});

test('resetScores clears rounds but keeps players', () => {
  let s = run(actions.addPlayer('Ann'), actions.addPlayer('Bob'));
  const annId = playerId(s, 0);
  s = reducer(s, actions.addRound({ [annId]: 5 }));
  s = reducer(s, actions.finish());
  s = reducer(s, actions.resetScores());
  assert.equal(s.players.length, 2);
  assert.deepEqual(s.rounds, []);
  assert.equal(s.finished, false);
});

test('setGame changes the active gameId', () => {
  const s = run(actions.setGame('golf'));
  assert.equal(s.gameId, 'golf');
});

test('reducer returns the same state for an unknown action', () => {
  const s = run(actions.addPlayer('Ann'));
  const next = reducer(s, { type: 'NOPE' });
  assert.equal(next, s);
});
