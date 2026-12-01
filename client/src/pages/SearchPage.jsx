import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import ContinentTiles from '../components/ContinentTiles.jsx';
import SearchBar from '../components/SearchBar.jsx';

const SUGGESTIONS = [
  { code: 'BRA', name: 'Brazil' },
  { code: 'KEN', name: 'Kenya' },
  { code: 'DEU', name: 'Germany' },
  { code: 'IND', name: 'India' },
  { code: 'NZL', name: 'New Zealand' },
];

const DOTS = ['#F59E0B', '#F43F6E', '#10B981', '#3B82F6', '#A78BFA', '#38BDF8'];

export default function SearchPage() {
  useEffect(() => {
    document.title = 'Nationprofile – look up any country';
  }, []);

  return (
    <main>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__dots" aria-hidden="true">
            {DOTS.map((c) => (
              <span key={c} className="dot dot--lg" style={{ background: c }} />
            ))}
          </div>
          <h1 className="hero__title">Look up any country</h1>
          <p className="hero__lead">Facts, economy, weather and exchange rates in one place, each pulled from a public source.</p>
          <SearchBar variant="hero" />
          <div className="hero__try">
            <span>Try:</span>
            {SUGGESTIONS.map((s) => (
              <Link key={s.code} to={`/country/${s.code}`} className="pill-link">
                {s.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <ContinentTiles />
    </main>
  );
}
