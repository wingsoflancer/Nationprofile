import { Link } from 'react-router-dom';
import Flag from './Flag.jsx';
import { ArrowRightIcon } from './icons.jsx';

/** One country in the continent grid. `accent` is its region's colour. */
export default function CountryListCard({ country, accent, detail }) {
  return (
    <Link to={`/country/${country.code}`} className="country-card" style={{ '--c': accent }}>
      <Flag country={country} size="md" />
      <span className="country-card__text">
        <span className="country-card__name">{country.name}</span>
        <span className="country-card__meta">
          <span className="dot country-card__dot" aria-hidden="true" />
          {detail}
        </span>
      </span>
      <ArrowRightIcon size={18} className="country-card__arrow" />
    </Link>
  );
}
