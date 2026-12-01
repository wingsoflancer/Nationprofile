import { formatIndicator } from '../lib/format.js';
import Card from './Card.jsx';
import { ChartIcon } from './icons.jsx';
import Sparkline from './Sparkline.jsx';

// Population is already in the key facts, so it is left out here.
const SHOWN = ['gdp', 'gdpPerCapita', 'lifeExpectancy', 'unemployment'];
const COLORS = { gdp: '#2563D9', gdpPerCapita: '#7346E0', lifeExpectancy: '#0B7F69', unemployment: '#C2570C' };

export default function EconomyCard({ section, onRetry }) {
  const indicators = section.data?.indicators.filter((i) => SHOWN.includes(i.key)) ?? [];
  const hasAny = indicators.some((i) => i.latest);

  return (
    <Card
      id="economy"
      title="Economy & society"
      icon={<ChartIcon />}
      className="card--blue"
      section={section}
      onRetry={onRetry}
      sourceDetail="latest year with data shown"
    >
      {section.data && (
        <>
          {!hasAny && <p className="muted">The World Bank has no figures for this country.</p>}
          {hasAny && (
            <>
              <p className="economy__caption muted">Trend since {indicators.find((i) => i.series.length)?.series[0].year}</p>
              <ul className="indicators">
                {indicators.map((ind) => (
                  <li key={ind.key} className="indicator">
                    <div>
                      <div className="indicator__label">{ind.label}</div>
                      <div className="indicator__note">
                        {ind.note}
                        {ind.latest && ` · ${ind.latest.year}`}
                      </div>
                    </div>
                    <div className={`indicator__value ${ind.latest ? '' : 'indicator__value--empty'}`}>
                      {formatIndicator(ind.latest?.value, ind.unit)}
                    </div>
                    <Sparkline series={ind.series} color={COLORS[ind.key]} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </Card>
  );
}
