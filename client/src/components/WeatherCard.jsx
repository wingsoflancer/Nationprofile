import { timeAgo } from '../lib/format.js';
import { SectionError, SourceBadge } from './Card.jsx';
import { WeatherIcon } from './icons.jsx';

export default function WeatherCard({ section, capital, onRetry }) {
  if (section.status === 'ok' && !section.data) return null; // no capital, nothing to show
  const d = section.data;
  const title = `Weather in ${d?.place ?? capital ?? 'the capital'}`;

  if (section.status === 'error') {
    return (
      <article className="card" aria-labelledby="weather-title">
        <div className="card__head">
          <h2 id="weather-title" className="card__title">
            {title}
          </h2>
        </div>
        <SectionError message={section.error} onRetry={onRetry} />
        <div className="card__foot">
          <SourceBadge source={section.source} />
        </div>
      </article>
    );
  }

  return (
    <article id="weather" className="card card--weather" aria-labelledby="weather-title">
      <h2 id="weather-title" className="card__title">
        {title}
      </h2>
      <div className="weather__now">
        <WeatherIcon name={d.icon} />
        <div>
          <div className="weather__temp">{Math.round(d.temperatureC)}°C</div>
          <div className="weather__label">{d.label}</div>
        </div>
      </div>
      <dl className="weather__details">
        <div>
          <dt>Wind</dt>
          <dd>{Math.round(d.windKmh)} km/h</dd>
        </div>
        <div>
          <dt>Humidity</dt>
          <dd>{d.humidity}%</dd>
        </div>
      </dl>
      <SourceBadge source={section.source} detail={`updated ${timeAgo(section.fetchedAt)}`} light />
    </article>
  );
}
