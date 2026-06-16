// actions.js — action types, creators, and the reducer. Defines the STATE SHAPE.
import { uid } from '../utils/id.js';

/**
 * STATE SHAPE (the contract every module relies on):
 * {
 *   gameId: string,                 // active game id, e.g. 'generic' | 'hearts'
 *   players: [{ id, name }],        // ordered list of players
 *   rounds:  [{ id, scores: { [playerId]: number } }],  // one entry per round
 *   finished: boolean,              // game has been ended
 * }
 * Per-round, every active player has a numeric entry in `scores`.
 */
export const initialState = {
  gameId: 'generic',
  players: [],
  rounds: [],
  finished: false,
};

export const T = {
  SET_GAME: 'SET_GAME',
  ADD_PLAYER: 'ADD_PLAYER',
  REMOVE_PLAYER: 'REMOVE_PLAYER',
  RENAME_PLAYER: 'RENAME_PLAYER',
  ADD_ROUND: 'ADD_ROUND',
  EDIT_ROUND: 'EDIT_ROUND',
  DELETE_ROUND: 'DELETE_ROUND',
  FINISH: 'FINISH',
  RESET_SCORES: 'RESET_SCORES',
  NEW_GAME: 'NEW_GAME',
  LOAD: 'LOAD',
};

export const actions = {
  setGame: (gameId) => ({ type: T.SET_GAME, gameId }),
  addPlayer: (name) => ({ type: T.ADD_PLAYER, name }),
  removePlayer: (id) => ({ type: T.REMOVE_PLAYER, id }),
  renamePlayer: (id, name) => ({ type: T.RENAME_PLAYER, id, name }),
  addRound: (scores) => ({ type: T.ADD_ROUND, scores }),
  editRound: (roundId, scores) => ({ type: T.EDIT_ROUND, roundId, scores }),
  deleteRound: (roundId) => ({ type: T.DELETE_ROUND, roundId }),
  finish: () => ({ type: T.FINISH }),
  resetScores: () => ({ type: T.RESET_SCORES }),
  newGame: () => ({ type: T.NEW_GAME }),
  load: (state) => ({ type: T.LOAD, state }),
};

export function reducer(state = initialState, action) {
  switch (action.type) {
    case T.SET_GAME:
      return { ...state, gameId: action.gameId };

    case T.ADD_PLAYER: {
      const name = String(action.name || '').trim();
      if (!name) return state;
      const player = { id: uid('p'), name };
      return { ...state, players: [...state.players, player] };
    }

    case T.REMOVE_PLAYER:
      return {
        ...state,
        players: state.players.filter((p) => p.id !== action.id),
        rounds: state.rounds.map((r) => {
          const scores = { ...r.scores };
          delete scores[action.id];
          return { ...r, scores };
        }),
      };

    case T.RENAME_PLAYER:
      return {
        ...state,
        players: state.players.map((p) =>
          p.id === action.id ? { ...p, name: String(action.name).trim() || p.name } : p
        ),
      };

    case T.ADD_ROUND:
      return {
        ...state,
        rounds: [...state.rounds, { id: uid('r'), scores: { ...action.scores } }],
      };

    case T.EDIT_ROUND:
      return {
        ...state,
        rounds: state.rounds.map((r) =>
          r.id === action.roundId ? { ...r, scores: { ...action.scores } } : r
        ),
      };

    case T.DELETE_ROUND:
      return { ...state, rounds: state.rounds.filter((r) => r.id !== action.roundId) };

    case T.FINISH:
      return { ...state, finished: true };

    case T.RESET_SCORES:
      return { ...state, rounds: [], finished: false };

    case T.NEW_GAME:
      return { ...initialState, gameId: state.gameId };

    case T.LOAD:
      return { ...initialState, ...action.state };

    default:
      return state;
  }
}
