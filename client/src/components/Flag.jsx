import { useState } from 'react';

/** Small SVG flags from the REST Countries flag CDN (crisp at any size, ~1 KB each). */
export function flagSrc(country) {
  if (country.code2) return `https://flags.restcountries.com/v5/svg/${country.code2.toLowerCase()}.svg`;
  return country.flagUrl ?? null;
}

/**
 * A country's flag. Decorative by default (the name is always next to it);
 * pass `label` when the flag stands alone. Falls back to the country code if the image fails.
 */
export default function Flag({ country, size = 'sm', label }) {
  const [failed, setFailed] = useState(false);
  const src = flagSrc(country);

  if (!src || failed) {
    return (
      <span className={`flag flag--${size} flag--fallback`} aria-label={label} role={label ? 'img' : undefined}>
        {country.code}
      </span>
    );
  }
  return (
    <img
      className={`flag flag--${size}`}
      src={src}
      alt={label ?? ''}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
