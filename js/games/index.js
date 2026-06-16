// index.js — import every game module and register it. Add new games here.
import { registerGame } from './registry.js';
import generic from './generic.js';
import hearts from './hearts.js';
import golf from './golf.js';
import spades from './spades.js';
import rummy from './rummy.js';
import uno from './uno.js';

// generic first so it is the default fallback in the registry.
[generic, hearts, golf, spades, rummy, uno].forEach(registerGame);

export { getGame, allGames } from './registry.js';
