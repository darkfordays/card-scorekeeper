// store.js — minimal observable store (Redux-shaped, no deps).

/**
 * Create a store.
 * @param {(state:any, action:object)=>any} reducer
 * @param {any} initialState
 * @returns {{getState:Function, dispatch:Function, subscribe:Function}}
 */
export function createStore(reducer, initialState) {
  let state = initialState;
  const listeners = new Set();

  return {
    getState: () => state,
    dispatch(action) {
      state = reducer(state, action);
      for (const listener of listeners) listener(state);
      return action;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
