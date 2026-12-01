import { describe, expect, it } from 'vitest';
import { formatIndicator, timeAgo } from './format.js';
import { matchCountries, normalize, splitMatch } from './search.js';

const countries = [
  { code: 'JPN', code2: 'JP', name: 'Japan', officialName: 'Japan', altSpellings: ['Nippon', 'Nihon'] },
  { code: 'JAM', code2: 'JM', name: 'Jamaica', officialName: 'Jamaica', altSpellings: [] },
  { code: 'AZE', code2: 'AZ', name: 'Azerbaijan', officialName: 'Republic of Azerbaijan', altSpellings: [] },
  { code: 'GBR', code2: 'GB', name: 'United Kingdom', officialName: 'United Kingdom of Great Britain', altSpellings: ['UK'] },
  { code: 'CIV', code2: 'CI', name: "Côte d'Ivoire", officialName: "Republic of Côte d'Ivoire", altSpellings: ['Ivory Coast'] },
];

const names = (list) => list.map((c) => c.name);

describe('matchCountries', () => {
  it('puts names that start with the query first', () => {
    expect(names(matchCountries(countries, 'ja'))).toEqual(['Jamaica', 'Japan']);
  });

  it('finds names that contain the query once it is 3+ letters', () => {
    expect(names(matchCountries(countries, 'jan'))).toEqual(['Azerbaijan']);
    expect(matchCountries(countries, 'an')).toHaveLength(0);
  });

  it('matches codes and alternative spellings', () => {
    expect(names(matchCountries(countries, 'uk'))).toEqual(['United Kingdom']);
    expect(names(matchCountries(countries, 'jpn'))).toEqual(['Japan']);
    expect(names(matchCountries(countries, 'ivory'))).toEqual(["Côte d'Ivoire"]);
    expect(names(matchCountries(countries, 'kingdom'))).toEqual(['United Kingdom']);
  });

  it('ignores accents and case', () => {
    expect(normalize('  Côte ')).toBe('cote');
    expect(names(matchCountries(countries, 'COTE'))).toEqual(["Côte d'Ivoire"]);
  });

  it('returns nothing for an empty query', () => {
    expect(matchCountries(countries, '   ')).toEqual([]);
  });
});

describe('splitMatch', () => {
  it('splits around the match for highlighting', () => {
    expect(splitMatch('Azerbaijan', 'JA')).toEqual(['Azerbai', 'ja', 'n']);
    expect(splitMatch('Japan', 'xyz')).toEqual(['Japan', '', '']);
  });
});

describe('formatting', () => {
  it('formats World Bank values by unit', () => {
    expect(formatIndicator(4.2e12, 'usd')).toBe('$4.2T');
    expect(formatIndicator(33800, 'usd')).toBe('$33,800');
    expect(formatIndicator(2.6, 'percent')).toBe('2.6%');
    expect(formatIndicator(84, 'years')).toBe('84.0');
    expect(formatIndicator(null, 'usd')).toBe('No data');
  });

  it('describes how long ago something happened', () => {
    const now = Date.parse('2026-11-22T12:00:00Z');
    expect(timeAgo('2026-11-22T11:54:00Z', now)).toBe('6 min ago');
    expect(timeAgo('2026-11-22T09:00:00Z', now)).toBe('3 hours ago');
    expect(timeAgo('2026-11-22T11:59:40Z', now)).toBe('just now');
  });
});
