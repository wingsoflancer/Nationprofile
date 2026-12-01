import { Link } from 'react-router-dom';
import { GlobeIcon } from './icons.jsx';
import SearchBar from './SearchBar.jsx';

export function Logo({ light = true }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo--light' : ''}`}>
      <span className="logo__mark">
        <GlobeIcon size={20} />
      </span>
      <span className="logo__text">Nationprofile</span>
    </Link>
  );
}

export default function Header({ showSearch }) {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Logo />
        {showSearch && <SearchBar variant="compact" />}
        <nav aria-label="Main" className="site-header__nav">
          <Link to={{ pathname: '/', hash: '#continents' }}>Continents</Link>
          <Link to={{ pathname: '/', hash: '#sources' }}>Sources</Link>
        </nav>
      </div>
    </header>
  );
}
