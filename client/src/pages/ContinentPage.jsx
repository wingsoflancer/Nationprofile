import { useEffect, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { getContinents, getCountries } from '../api/client.js';
import ContinentShape from '../components/ContinentShape.jsx';
import CountryListCard from '../components/CountryListCard.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { chipColor, continentColor, continentPath, continentVars, themeVars } from '../lib/colors.js';
import { formatArea, formatCompact } from '../lib/format.js';
import NotFoundPage from './NotFoundPage.jsx';

const SORTS = [
  { value: 'name', label: 'Name A–Z' },
  { value: 'population', label: 'Population, largest first' },
  { value: 'area', label: 'Area, largest first' },
];

export default function ContinentPage() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const subregion = params.get('subregion') ?? '';
  const sort = SORTS.some((s) => s.value === params.get('sort')) ? params.get('sort') : 'name';

  const continents = useFetch((signal) => getContinents(signal), []);
  const countries = useFetch((signal) => getCountries({ region: slug, sort }, signal), [slug, sort]);

  const continent = continents.data?.find((c) => c.slug === slug.toLowerCase());
  const name = continent?.name ?? slug;
  const color = continentColor(name);

  useEffect(() => {
    if (continent) document.title = `Countries in ${continent.name} – Nationprofile`;
  }, [continent]);

  // Each subregion keeps the same colour for its chip and its countries' badges.
  const subColors = useMemo(
    () => new Map(continent?.subregions.map((s, i) => [s.name, chipColor(i)]) ?? []),
    [continent],
  );

  const shown = (countries.data ?? []).filter((c) => !subregion || (c.subregion ?? 'Other') === subregion);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value && !(key === 'sort' && value === 'name')) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  };

  if (continents.data && !continent) {
    return <NotFoundPage title={`We couldn't find a continent called "${slug}"`} />;
  }

  const detail = (c) => {
    if (sort === 'population') return `${formatCompact(c.population)} people · ${c.capital ?? 'No capital'}`;
    if (sort === 'area') return `${formatArea(c.areaKm2)} · ${c.capital ?? 'No capital'}`;
    return [c.capital ?? 'No capital', c.subregion].filter(Boolean).join(' · ');
  };

  return (
    <>
      <section className="band band--with-shape" style={themeVars(color)}>
        <ContinentShape region={name} className="band__shape" />
        <div className="container band__inner">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{name}</span>
          </nav>
          <div>
            <h1 className="band__title">{name}</h1>
            {continent && (
              <p className="band__lead">
                {continent.count} countries and territories
                {continent.subregions.length > 1 && ` in ${continent.subregions.length} regions`}
              </p>
            )}
          </div>
          {continents.data && (
            <nav aria-label="Continents" className="continent-switch">
              {continents.data.map((c) => (
                <Link
                  key={c.slug}
                  to={continentPath(c.name)}
                  className={`continent-switch__link ${c.slug === continent?.slug ? 'is-current' : ''}`}
                  style={continentVars(c.name)}
                  aria-current={c.slug === continent?.slug ? 'page' : undefined}
                >
                  {c.name}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </section>

      <main className="container page-body">
        <div className="toolbar">
          {continent && continent.subregions.length > 1 && (
            <div role="group" aria-label="Filter by region" className="chips">
              <button
                type="button"
                className={`chip-button ${!subregion ? 'is-on' : ''}`}
                style={themeVars({ solid: '#1B1640', tint: '#E6E2F7', text: '#1B1640' })}
                aria-pressed={!subregion}
                onClick={() => update({ subregion: '' })}
              >
                All regions <span className="chip-button__count">{continent.count}</span>
              </button>
              {continent.subregions.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  className={`chip-button ${subregion === s.name ? 'is-on' : ''}`}
                  style={themeVars(subColors.get(s.name))}
                  aria-pressed={subregion === s.name}
                  onClick={() => update({ subregion: s.name })}
                >
                  {s.name} <span className="chip-button__count">{s.count}</span>
                </button>
              ))}
            </div>
          )}
          <div className="sort">
            <label htmlFor="sort">Sort</label>
            <select id="sort" value={sort} onChange={(e) => update({ sort: e.target.value })}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {countries.error && (
          <div className="notice notice--error" role="alert">
            <p>{countries.error.message}</p>
            <button type="button" className="button button--outline" onClick={countries.reload}>
              Try again
            </button>
          </div>
        )}

        {countries.loading && !countries.data && (
          <div className="country-grid">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="country-card country-card--skeleton" />
            ))}
          </div>
        )}

        {countries.data && (
          <>
            <p className="muted" role="status">
              {subregion ? `Showing ${shown.length} in ${subregion}` : `Showing all ${shown.length} in ${name}`}
            </p>
            <div className="country-grid">
              {shown.map((c) => (
                <CountryListCard
                  key={c.code}
                  country={c}
                  accent={(subColors.get(c.subregion ?? 'Other') ?? color).solid}
                  detail={detail(c)}
                />
              ))}
            </div>
          </>
        )}
      </main>
    </>
  );
}
