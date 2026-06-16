// scoring.test.js — pure-derivation tests for js/models/scoring.js
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  computeTotals,
  standings,
  leaders,
  reachedTarget,
} from '../js/models/scoring.js';

// --- small helpers to build a state without the reducer -----------------
function makeState(players, rounds) {
  return { gameId: 'generic', players, rounds, finished: false };
}
const P = (id, name) => ({ id, name });
const R = (id, scores) => ({ id, scores });

test('computeTotals sums scores across rounds', () => {
  const state = makeState(
    [P('a', 'Ann'), P('b', 'Bob')],
    [R('r1', { a: 10, b: 5 }), R('r2', { a: 3, b: 7 })]
  );
  assert.deepEqual(computeTotals(state), { a: 13, b: 12 });
});

test('computeTotals starts every player at 0 with no rounds', () => {
  const state = makeState([P('a', 'Ann'), P('b', 'Bob')], []);
  assert.deepEqual(computeTotals(state), { a: 0, b: 0 });
});

test('computeTotals ignores unknown player ids in round scores', () => {
  const state = makeState(
    [P('a', 'Ann')],
    [R('r1', { a: 4, ghost: 99 }), R('r2', { a: 6 })]
  );
  const totals = computeTotals(state);
  assert.equal(totals.a, 10);
  assert.equal('ghost' in totals, false);
});

test('computeTotals treats non-numeric values as 0', () => {
  const state = makeState([P('a', 'Ann')], [R('r1', { a: 'oops' })]);
  assert.deepEqual(computeTotals(state), { a: 0 });
});

test("standings sorts best-first for objective 'high'", () => {
  const state = makeState(
    [P('a', 'Ann'), P('b', 'Bob'), P('c', 'Cy')],
    [R('r1', { a: 10, b: 30, c: 20 })]
  );
  const rows = standings(state, 'high');
  assert.deepEqual(
    rows.map((r) => r.id),
    ['b', 'c', 'a']
  );
  assert.deepEqual(
    rows.map((r) => r.rank),
    [1, 2, 3]
  );
});

test("standings sorts best-first for objective 'low'", () => {
  const state = makeState(
    [P('a', 'Ann'), P('b', 'Bob'), P('c', 'Cy')],
    [R('r1', { a: 10, b: 30, c: 20 })]
  );
  const rows = standings(state, 'low');
  assert.deepEqual(
    rows.map((r) => r.id),
    ['a', 'c', 'b']
  );
  assert.deepEqual(
    rows.map((r) => r.rank),
    [1, 2, 3]
  );
});

test('standings rows carry id, name and total', () => {
  const state = makeState([P('a', 'Ann')], [R('r1', { a: 5 })]);
  const [row] = standings(state, 'high');
  assert.equal(row.id, 'a');
  assert.equal(row.name, 'Ann');
  assert.equal(row.total, 5);
});

test('standings assigns tied players the same rank (high)', () => {
  const state = makeState(
    [P('a', 'Ann'), P('b', 'Bob'), P('c', 'Cy')],
    [R('r1', { a: 20, b: 20, c: 5 })]
  );
  const rows = standings(state, 'high');
  const byId = Object.fromEntries(rows.map((r) => [r.id, r.rank]));
  assert.equal(byId.a, 1);
  assert.equal(byId.b, 1);
  // tie skips a rank: next distinct total gets rank 3
  assert.equal(byId.c, 3);
});

test('standings assigns tied players the same rank (low)', () => {
  const state = makeState(
    [P('a', 'Ann'), P('b', 'Bob'), P('c', 'Cy')],
    [R('r1', { a: 5, b: 5, c: 9 })]
  );
  const rows = standings(state, 'low');
  const byId = Object.fromEntries(rows.map((r) => [r.id, r.rank]));
  assert.equal(byId.a, 1);
  assert.equal(byId.b, 1);
  assert.equal(byId.c, 3);
});

test('leaders returns all players tied at rank 1', () => {
  const state = makeState(
    [P('a', 'Ann'), P('b', 'Bob'), P('c', 'Cy')],
    [R('r1', { a: 30, b: 30, c: 10 })]
  );
  const top = leaders(state, 'high');
  assert.equal(top.length, 2);
  assert.deepEqual(
    top.map((r) => r.id).sort(),
    ['a', 'b']
  );
  assert.ok(top.every((r) => r.rank === 1));
});

test('leaders returns a single leader when there is no tie', () => {
  const state = makeState(
    [P('a', 'Ann'), P('b', 'Bob')],
    [R('r1', { a: 1, b: 2 })]
  );
  const top = leaders(state, 'low');
  assert.equal(top.length, 1);
  assert.equal(top[0].id, 'a');
});

test('leaders returns [] when there are no rounds', () => {
  const state = makeState([P('a', 'Ann'), P('b', 'Bob')], []);
  assert.deepEqual(leaders(state, 'high'), []);
});

test('leaders returns [] when there are no players', () => {
  const state = makeState([], [R('r1', {})]);
  assert.deepEqual(leaders(state, 'high'), []);
});

test('reachedTarget is true when a total meets the target', () => {
  const state = makeState(
    [P('a', 'Ann'), P('b', 'Bob')],
    [R('r1', { a: 60, b: 10 }), R('r2', { a: 40, b: 10 })]
  );
  assert.equal(reachedTarget(state, 100), true);
});

test('reachedTarget is false when no total reaches the target', () => {
  const state = makeState(
    [P('a', 'Ann'), P('b', 'Bob')],
    [R('r1', { a: 60, b: 10 })]
  );
  assert.equal(reachedTarget(state, 100), false);
});

test('reachedTarget is false for a null/0 target (open-ended game)', () => {
  const state = makeState([P('a', 'Ann')], [R('r1', { a: 999 })]);
  assert.equal(reachedTarget(state, null), false);
  assert.equal(reachedTarget(state, 0), false);
});
