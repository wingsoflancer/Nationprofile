const SOURCES = [
  { name: 'REST Countries', url: 'https://restcountries.com', color: '#F43F6E' },
  { name: 'World Bank', url: 'https://data.worldbank.org', color: '#3B82F6' },
  { name: 'Wikipedia', url: 'https://en.wikipedia.org', color: '#F59E0B' },
  { name: 'Open-Meteo', url: 'https://open-meteo.com', color: '#38BDF8' },
  { name: 'ExchangeRate-API', url: 'https://www.exchangerate-api.com', color: '#10B981' },
];

export default function Footer() {
  return (
    <footer id="sources" className="site-footer">
      <div className="container site-footer__inner">
        <span className="site-footer__label">Data from</span>
        {SOURCES.map((s) => (
          <a key={s.name} href={s.url} target="_blank" rel="noreferrer" className="site-footer__source">
            <span className="dot" style={{ background: s.color }} aria-hidden="true" />
            {s.name}
          </a>
        ))}
      </div>
    </footer>
  );
}
