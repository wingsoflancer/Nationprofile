import { formatRate } from '../lib/format.js';
import Card from './Card.jsx';
import { CoinIcon } from './icons.jsx';

const money = (currency, amount) => `${currency.symbol ?? ''}${formatRate(amount)}${currency.symbol ? '' : ` ${currency.code}`}`;

export default function CurrencyCard({ section, onRetry }) {
  const d = section.data;
  return (
    <Card
      id="currency"
      title="Currency"
      icon={<CoinIcon />}
      className="card--green"
      section={section}
      onRetry={onRetry}
      sourceDetail={d?.currencies.length ? 'rates updated daily' : null}
    >
      {d && d.currencies.length === 0 && <p className="muted">This place has no official currency.</p>}
      {d?.currencies.map((c) => (
        <div key={c.code} className="currency">
          {c.code === 'USD' ? (
            <p className="currency__main">
              <span className="currency__amount">US dollar</span>
            </p>
          ) : (
            <p className="currency__main">
              <span className="muted">1 USD =</span> <span className="currency__amount">{money(c, c.perUSD)}</span>
            </p>
          )}
          <p className="currency__name">
            {c.name} · {c.code}
          </p>
          <div className="currency__others">
            {c.code !== 'EUR' && c.perEUR !== null && <span className="chip chip--green">1 EUR = {money(c, c.perEUR)}</span>}
            {c.code !== 'GBP' && c.perGBP !== null && <span className="chip chip--green">1 GBP = {money(c, c.perGBP)}</span>}
          </div>
        </div>
      ))}
    </Card>
  );
}
