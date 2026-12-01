// Trimmed REST Countries v5 objects, in the shape the API returns them.

export const canada = {
  names: {
    common: 'Canada',
    official: 'Canada',
    alternates: [],
    native: { eng: { common: 'Canada', official: 'Canada' }, fra: { common: 'Canada', official: 'Canada' } },
  },
  codes: { alpha_2: 'CA', alpha_3: 'CAN' },
  capitals: [
    {
      attributes: { primary: true, administrative: false },
      coordinates: { lat: 45.42, lng: -75.7 },
      name: 'Ottawa',
    },
  ],
  flag: {
    emoji: '🇨🇦',
    url_png: 'https://flags.restcountries.com/v5/w640/ca.png',
    url_svg: 'https://flags.restcountries.com/v5/svg/ca.svg',
  },
  region: 'Americas',
  subregion: 'North America',
  population: 41798407,
  area: { kilometers: 9984670, miles: 3855101.1 },
  languages: [
    { iso639_1: 'en', iso639_3: 'eng', name: 'English', native_name: 'English' },
    { iso639_1: 'fr', iso639_3: 'fra', name: 'French', native_name: 'français' },
  ],
  currencies: [{ code: 'CAD', name: 'Canadian dollar', symbol: '$' }],
  borders: ['USA'],
};

export const southAfrica = {
  names: {
    common: 'South Africa',
    official: 'Republic of South Africa',
    alternates: ['ZA', 'RSA'],
    native: { afr: { common: 'Suid-Afrika', official: 'Republiek van Suid-Afrika' } },
  },
  codes: { alpha_2: 'ZA', alpha_3: 'ZAF' },
  capitals: [
    { attributes: { primary: false, executive: true }, coordinates: { lat: -25.7, lng: 28.2 }, name: 'Pretoria' },
    { attributes: { primary: true, legislative: true }, coordinates: { lat: -33.9, lng: 18.4 }, name: 'Cape Town' },
  ],
  flag: { emoji: '🇿🇦', url_png: null, url_svg: 'https://flags.restcountries.com/v5/svg/za.svg' },
  region: 'Africa',
  subregion: 'Southern Africa',
  population: 63000000,
  area: { kilometers: 1221037 },
  languages: [],
  currencies: [{ code: 'ZAR', name: 'South African rand', symbol: 'R' }],
  borders: ['BWA', 'LSO'],
};

export const antarctica = {
  names: { common: 'Antarctica', official: 'Antarctica' },
  codes: { alpha_2: 'AQ', alpha_3: 'ATA' },
  capitals: [],
  flag: { emoji: '🇦🇶' },
  region: 'Antarctic',
  subregion: '',
  population: 1000,
  area: { kilometers: 14000000 },
};
