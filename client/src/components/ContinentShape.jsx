import { CONTINENT_SHAPES } from '../lib/continentShapes.js';

/** Decorative outline of a continent, drawn in the current text colour. */
export default function ContinentShape({ region, className = '' }) {
  const shape = CONTINENT_SHAPES[String(region ?? '').toLowerCase()];
  if (!shape) return null;
  return (
    <svg
      className={`continent-shape ${className}`}
      viewBox={shape.viewBox}
      preserveAspectRatio="xMaxYMax meet"
      aria-hidden="true"
      focusable="false"
    >
      <path d={shape.d} fill="currentColor" />
    </svg>
  );
}
