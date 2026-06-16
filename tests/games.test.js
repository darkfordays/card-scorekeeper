// games.test.js — contract + validation tests for every registered game module.
import test from 'node:test';
import assert from 'node:assert/strict';

import generic from '../js/games/generic.js';
import hearts from '../js/games/hearts.js';
import golf from '../js/games/golf.js';
import spades from '../js/games/spades.js';
import rummy from '../js/games/rummy.js';
import uno from '../js/games/uno.js';

const GAMES = [generic, hearts, golf, spades, rummy, uno];

// Games whose objective forbids negative scores.
const NO_NEGATIVES = new Set(['rummy', 'uno']);

const twoPlayers = [
  { id: 'p1', name: 'Ann' },
  { id: 'p2', name: 'Bob' },
];

test('every game exposes the required keys with correct types', () => {
  for (const g of GAMES) {
    assert.equal(typeof g.id, 'string', `${g.id}: id is a string`);
    assert.ok(g.id.length > 0, `${g.id}: id is non-empty`);
    assert.equal(typeof g.name, 'string', `${g.id}: name is a string`);
    assert.equal(typeof g.emoji, 'string', `${g.id}: emoji is a string`);
    assert.equal(typeof g.objective, 'string', `${g.id}: objective is a string`);
    assert.equal(typeof g.minPlayers, 'number', `${g.id}: minPlayers is a number`);
    assert.equal(typeof g.maxPlayers, 'number', `${g.id}: maxPlayers is a number`);
    assert.equal(typeof g.validate, 'function', `${g.id}: validate is a function`);
    // targetScore is either a number or null
    assert.ok(
      g.targetScore === null || typeof g.targetScore === 'number',
      `${g.id}: targetScore is number|null`
    );
  }
});

test("every game objective is 'low' or 'high'", () => {
  for (const g of GAMES) {
    assert.ok(
      g.objective === 'low' || g.objective === 'high',
      `${g.id}: objective '${g.objective}' is low|high`
    );
  }
});

test('every game has minPlayers <= maxPlayers (and >= 1)', () => {
  for (const g of GAMES) {
    assert.ok(g.minPlayers >= 1, `${g.id}: minPlayers >= 1`);
    assert.ok(
      g.minPlayers <= g.maxPlayers,
      `${g.id}: minPlayers (${g.minPlayers}) <= maxPlayers (${g.maxPlayers})`
    );
  }
});

test('game ids are unique', () => {
  const ids = GAMES.map((g) => g.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('validate accepts a valid numeric score map for 2 players', () => {
  for (const g of GAMES) {
    // Use small non-negative values so negative-forbidding games also pass.
    const res = g.validate({ p1: 5, p2: 3 }, twoPlayers);
    assert.equal(res.ok, true, `${g.id}: valid scores accepted`);
  }
});

test('validate accepts numeric strings', () => {
  for (const g of GAMES) {
    const res = g.validate({ p1: '5', p2: '3' }, twoPlayers);
    assert.equal(res.ok, true, `${g.id}: numeric strings accepted`);
  }
});

test('validate rejects an empty value with a message', () => {
  for (const g of GAMES) {
    const res = g.validate({ p1: '', p2: 3 }, twoPlayers);
    assert.equal(res.ok, false, `${g.id}: empty value rejected`);
    assert.equal(typeof res.message, 'string', `${g.id}: rejection has a message`);
    assert.ok(res.message.length > 0, `${g.id}: rejection message is non-empty`);
  }
});

test('validate rejects a NaN value with a message', () => {
  for (const g of GAMES) {
    const res = g.validate({ p1: 'abc', p2: 3 }, twoPlayers);
    assert.equal(res.ok, false, `${g.id}: NaN value rejected`);
    assert.equal(typeof res.message, 'string', `${g.id}: rejection has a message`);
  }
});

test('validate rejects a missing/null value with a message', () => {
  for (const g of GAMES) {
    const res = g.validate({ p1: 7 }, twoPlayers); // p2 missing
    assert.equal(res.ok, false, `${g.id}: missing value rejected`);
    assert.equal(typeof res.message, 'string', `${g.id}: rejection has a message`);
  }
});

test('negative-forbidding games reject negative scores', () => {
  for (const g of GAMES.filter((x) => NO_NEGATIVES.has(x.id))) {
    const res = g.validate({ p1: -1, p2: 3 }, twoPlayers);
    assert.equal(res.ok, false, `${g.id}: negative rejected`);
    assert.equal(typeof res.message, 'string', `${g.id}: rejection has a message`);
  }
});

test('generic and golf allow negative scores', () => {
  for (const g of [generic, golf]) {
    const res = g.validate({ p1: -5, p2: 3 }, twoPlayers);
    assert.equal(res.ok, true, `${g.id}: negatives allowed`);
  }
});
