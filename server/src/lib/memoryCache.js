/**
 * Small in-memory cache with a lifetime per entry, used for fast-changing data
 * (weather, exchange rates). Concurrent requests for the same key share one fetch.
 */
export class MemoryCache {
  #store = new Map();
  #pending = new Map();

  /** Returns { value, storedAt } or undefined if missing or expired. */
  get(key) {
    const entry = this.#store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.#store.delete(key);
      return undefined;
    }
    return { value: entry.value, storedAt: entry.storedAt };
  }

  set(key, value, ttlMs) {
    this.#store.set(key, { value, storedAt: new Date(), expiresAt: Date.now() + ttlMs });
  }

  /** Get the cached entry, or run `load` once, cache its result and return it. */
  async wrap(key, ttlMs, load) {
    const hit = this.get(key);
    if (hit) return hit;
    if (this.#pending.has(key)) return this.#pending.get(key);

    const promise = (async () => {
      try {
        const value = await load();
        this.set(key, value, ttlMs);
        return this.get(key);
      } finally {
        this.#pending.delete(key);
      }
    })();
    this.#pending.set(key, promise);
    return promise;
  }

  clear() {
    this.#store.clear();
    this.#pending.clear();
  }
}

export const MINUTE = 60 * 1000;
export const HOUR = 60 * MINUTE;
