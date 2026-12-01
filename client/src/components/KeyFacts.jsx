import { formatArea, formatCompact, listNames } from '../lib/format.js';
import { SourceBadge } from './Card.jsx';

const currencyLabel = (currencies) =>
  currencies?.length
    ? currencies.map((c) => (c.symbol ? `${c.name} (${c.symbol})` : c.name)).join(', ')
    : 'None';

/** The coloured row of quick facts under the country header (from REST Countries). */
export default function KeyFacts({ section }) {
  const d = section.data;
  const facts = [
    { label: 'Capital', value: d.capital ?? 'None', tone: 'pink' },
    { label: 'Population', value: formatCompact(d.population), tone: 'violet' },
    { label: 'Area', value: formatArea(d.areaKm2), tone: 'green' },
    { label: d.languages?.length > 1 ? 'Languages' : 'Language', value: listNames(d.languages), tone: 'amber' },
    { label: d.currencies?.length > 1 ? 'Currencies' : 'Currency', value: currencyLabel(d.currencies), tone: 'blue' },
  ];

  return (
    <section aria-label="Key facts" className="key-facts-wrap">
      <dl className="key-facts">
        {facts.map((f) => (
          <div key={f.label} className={`fact fact--${f.tone}`}>
            <dt className="fact__label">{f.label}</dt>
            <dd className="fact__value">{f.value}</dd>
          </div>
        ))}
      </dl>
      <SourceBadge source={section.source} />
    </section>
  );
}
