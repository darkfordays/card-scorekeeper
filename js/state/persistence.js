// persistence.js — save/load state to localStorage with a versioned key.

const KEY = 'card-scorekeeper:v1';

/** Save state. Swallows quota/serialization errors. */
export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — ignore */
  }
}

/** Load state, or null if none / unreadable. */
export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Wire a store so every change is persisted automatically. */
export function persist(store) {
  store.subscribe((state) => save(state));
}
