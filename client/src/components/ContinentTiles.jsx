import { Link } from 'react-router-dom';
import { getContinents } from '../api/client.js';
import { useFetch } from '../hooks/useFetch.js';
import { continentPath, continentVars } from '../lib/colors.js';
import ContinentShape from './ContinentShape.jsx';
import { ArrowRightIcon } from './icons.jsx';

export default function ContinentTiles() {
  const { data: continents, error, loading, reload } = useFetch((signal) => getContinents(signal), []);
  const total = continents?.reduce((sum, c) => sum + c.count, 0) ?? 0;

  return (
    <section id="continents" className="container section" aria-labelledby="continents-title">
      <div className="section__head">
        <div>
          <h2 id="continents-title" className="section__title">
            Browse by continent
          </h2>
          <p className="section__lead">Pick a continent to see all of its countries, then filter by region.</p>
        </div>
        {total > 0 && <span className="muted">{total} countries and territories</span>}
      </div>

      {loading && !continents && (
        <div className="tile-grid">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="tile tile--skeleton" />
          ))}
        </div>
      )}

      {error && (
        <div className="notice notice--error" role="alert">
          <p>{error.message}</p>
          <button type="button" className="button button--outline" onClick={reload}>
            Try again
          </button>
        </div>
      )}

      {continents?.length === 0 && (
        <p className="notice">No countries yet. The server is still filling its database, so check back in a minute.</p>
      )}

      {continents?.length > 0 && (
        <div className="tile-grid">
          {continents.map((c) => (
            <Link key={c.slug} to={continentPath(c.name)} className="tile" style={continentVars(c.name)}>
              <ContinentShape region={c.name} className="tile__shape" />
              <span className="tile__name">{c.name}</span>
              <span className="tile__meta">
                {c.count} {c.count === 1 ? 'country' : 'countries'}
                <ArrowRightIcon size={22} />
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
