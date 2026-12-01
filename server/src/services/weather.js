import weatherCodes from '../../data/weatherCodes.json' with { type: 'json' };
import { fetchJson, SourceError } from '../lib/http.js';

const SOURCE = 'Open-Meteo';

/** Map a WMO weather code to a label and an icon name for the client. */
export function describeWeather(code, isDay = true) {
  const entry = weatherCodes[String(code)] ?? { label: 'Unknown', icon: 'cloud' };
  return { label: entry.label, icon: !isDay && entry.nightIcon ? entry.nightIcon : entry.icon };
}

export async function fetchCurrentWeather(lat, lng) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,is_day&timezone=auto';
  const body = await fetchJson(url, { source: SOURCE, timeoutMs: 6_000 });
  const current = body?.current;
  if (!current) throw new SourceError(SOURCE, 'Open-Meteo sent no current weather.');

  const isDay = current.is_day === 1;
  return {
    temperatureC: current.temperature_2m ?? null,
    humidity: current.relative_humidity_2m ?? null,
    windKmh: current.wind_speed_10m ?? null,
    code: current.weather_code ?? null,
    isDay,
    ...describeWeather(current.weather_code, isDay),
    observedAt: current.time ?? null,
    timezone: body.timezone ?? null,
  };
}
