// All calls go to our own server under /api. In development Vite proxies them to Node.

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function getJson(path, signal) {
  let res;
  try {
    res = await fetch(`/api${path}`, { signal, headers: { Accept: 'application/json' } });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError("Couldn't reach the Nationprofile server. Is it running?", 0);
  }
  if (!res.ok) {
    let message = null;
    try {
      message = (await res.json()).error;
    } catch {
      // not JSON, use the default message
    }
    throw new ApiError(message || `Request failed (HTTP ${res.status}).`, res.status);
  }
  return res.json();
}

const query = (params) => {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return entries.length ? `?${new URLSearchParams(entries)}` : '';
};

// The full list is small (~250) and needed by every search box, so it is loaded once.
let allCountries = null;
export function getAllCountries() {
  allCountries ??= getJson('/countries').then(
    (list) => {
      if (list.length === 0) allCountries = null; // database still filling: try again next time
      return list;
    },
    (err) => {
      allCountries = null;
      throw err;
    },
  );
  return allCountries;
}

export const getCountries = ({ region, subregion, sort } = {}, signal) =>
  getJson(`/countries${query({ region, subregion, sort })}`, signal);

export const getContinents = (signal) => getJson('/continents', signal);

export const getProfile = (code, signal) => getJson(`/countries/${encodeURIComponent(code)}`, signal);

export const getStatus = (signal) => getJson('/status', signal);
