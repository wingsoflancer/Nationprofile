// One colour per continent, used on tiles, page headers and country code badges.
// `solid` carries white text; `text` is the readable shade on top of `tint`.
export const CONTINENT_COLORS = {
  africa: { solid: '#C2570C', tint: '#FFEBDB', text: '#9A4A06' },
  americas: { solid: '#C42A55', tint: '#FFE3EA', text: '#A3224A' },
  asia: { solid: '#0B7F69', tint: '#DDF5EE', text: '#0B6B59' },
  europe: { solid: '#2563D9', tint: '#E0EBFF', text: '#1D4FB0' },
  oceania: { solid: '#7346E0', tint: '#EDE6FF', text: '#5B34C7' },
  antarctic: { solid: '#0E7FA6', tint: '#DDF3FA', text: '#0B6584' },
};

const FALLBACK = { solid: '#4F35E0', tint: '#EEEAFF', text: '#3A24B8' };

// Subregion chips cycle through these so neighbouring chips look different.
const CHIP_PALETTE = [
  CONTINENT_COLORS.americas,
  CONTINENT_COLORS.africa,
  CONTINENT_COLORS.oceania,
  CONTINENT_COLORS.europe,
  CONTINENT_COLORS.asia,
  CONTINENT_COLORS.antarctic,
];

export const continentColor = (region) => CONTINENT_COLORS[String(region ?? '').toLowerCase()] ?? FALLBACK;

/** CSS custom properties for an element themed by a colour set. */
export const themeVars = ({ solid, tint, text }) => ({ '--c': solid, '--c-tint': tint, '--c-text': text });

export const continentVars = (region) => themeVars(continentColor(region));

export const chipColor = (index) => CHIP_PALETTE[index % CHIP_PALETTE.length];

export const continentPath = (region) => `/continent/${encodeURIComponent(String(region).toLowerCase())}`;
