import { config } from '../config.js';

/** An outside data source failed. `message` is safe to show to users. */
export class SourceError extends Error {
  constructor(source, message, { status, retryAfterSeconds, cause } = {}) {
    super(message, { cause });
    this.name = 'SourceError';
    this.source = source;
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/**
 * Fetch JSON from an outside API with a timeout and a descriptive User-Agent.
 * Throws SourceError with a readable message on any failure.
 */
export async function fetchJson(url, { source, headers = {}, timeoutMs = 5000 } = {}) {
  const started = Date.now();
  const logFailure = (reason) =>
    console.warn(`[${source}] ${new URL(url).pathname} failed after ${Date.now() - started} ms: ${reason}`);

  let res;
  try {
    res = await fetch(url, {
      headers: { 'User-Agent': config.userAgent, Accept: 'application/json', ...headers },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    const timedOut = err?.name === 'TimeoutError';
    logFailure(timedOut ? 'timed out' : err?.message);
    throw new SourceError(source, timedOut ? `${source} didn't respond in time.` : `Couldn't reach ${source}.`, {
      cause: err,
    });
  }

  if (!res.ok) {
    const retryAfterSeconds = Number(res.headers.get('retry-after')) || undefined;
    if (res.status === 429) {
      throw new SourceError(source, `${source} is getting too many requests right now. Try again in a moment.`, {
        status: 429,
        retryAfterSeconds,
      });
    }
    logFailure(`HTTP ${res.status}`);
    throw new SourceError(source, `${source} returned an error (HTTP ${res.status}).`, { status: res.status });
  }

  try {
    return await res.json();
  } catch (err) {
    logFailure('invalid JSON');
    throw new SourceError(source, `${source} sent a response we couldn't read.`, { cause: err });
  }
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
