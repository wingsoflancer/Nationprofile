import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProfile } from '../api/client.js';
import AboutCard from '../components/AboutCard.jsx';
import ContinentShape from '../components/ContinentShape.jsx';
import CurrencyCard from '../components/CurrencyCard.jsx';
import { flagSrc } from '../components/Flag.jsx';
import EconomyCard from '../components/EconomyCard.jsx';
import KeyFacts from '../components/KeyFacts.jsx';
import NeighboursCard from '../components/NeighboursCard.jsx';
import WeatherCard from '../components/WeatherCard.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { continentPath, continentVars } from '../lib/colors.js';
import NotFoundPage from './NotFoundPage.jsx';

function CountrySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading country">
      <section className="band band--skeleton">
        <div className="container band__inner">
          <div className="skeleton skeleton--title" />
        </div>
      </section>
      <main className="container page-body">
        <div className="key-facts">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="fact skeleton skeleton--fact" />
          ))}
        </div>
        <div className="profile-grid">
          <div className="profile-grid__main">
            <div className="card skeleton-card" />
            <div className="card skeleton-card skeleton-card--tall" />
          </div>
          <div className="profile-grid__side">
            <div className="card skeleton-card" />
            <div className="card skeleton-card" />
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CountryPage() {
  const { code } = useParams();
  const { data: profile, error, loading, reload } = useFetch((signal) => getProfile(code, signal), [code]);

  useEffect(() => {
    if (profile) document.title = `${profile.name} – Nationprofile`;
  }, [profile]);

  if (error?.status === 404) {
    return <NotFoundPage title={`We couldn't find "${code}"`} message="Check the spelling or search again." />;
  }
  if (error) {
    return (
      <main className="container page-body">
        <div className="notice notice--error" role="alert">
          <p>{error.message}</p>
          <button type="button" className="button button--outline" onClick={reload}>
            Try again
          </button>
        </div>
      </main>
    );
  }
  if (loading && !profile) return <CountrySkeleton />;
  if (!profile) return null;

  const { overview, about, economy, weather, currency } = profile.sections;
  const o = overview.data;

  return (
    <>
      <section className="band band--with-shape" style={continentVars(profile.region)}>
        <ContinentShape region={profile.region} className="band__shape" />
        <div className="container band__inner">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to={continentPath(profile.region)}>{profile.region}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{profile.name}</span>
          </nav>
          <div className="country-head">
            {flagSrc({ ...o, code: profile.code }) ? (
              <img className="country-head__flag" src={flagSrc({ ...o, code: profile.code })} alt={`Flag of ${profile.name}`} />
            ) : (
              <span className="country-head__emoji" role="img" aria-label={`Flag of ${profile.name}`}>
                {o.flagEmoji}
              </span>
            )}
            <div className="country-head__text">
              <h1 className="band__title">{profile.name}</h1>
              {o.officialName !== profile.name && <p className="country-head__official">{o.officialName}</p>}
              <div className="country-head__chips">
                {o.nativeName && <span className="glass-chip">{o.nativeName}</span>}
                <Link to={continentPath(profile.region)} className="glass-chip glass-chip--solid">
                  {profile.region}
                </Link>
                {o.subregion && <span className="glass-chip">{o.subregion}</span>}
                <span className="glass-chip">
                  {profile.code}
                  {o.code2 ? ` / ${o.code2}` : ''}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="container page-body page-body--overlap">
        <KeyFacts section={overview} />
        <div className="profile-grid">
          <div className="profile-grid__main">
            <AboutCard section={about} onRetry={reload} />
            <EconomyCard section={economy} onRetry={reload} />
          </div>
          <aside className="profile-grid__side" aria-label="Weather, currency and neighbours">
            <WeatherCard section={weather} capital={o.capital} onRetry={reload} />
            <CurrencyCard section={currency} onRetry={reload} />
            <NeighboursCard name={profile.name} overview={overview} />
          </aside>
        </div>
      </main>
    </>
  );
}
