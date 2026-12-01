import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import ContinentPage from './pages/ContinentPage.jsx';
import CountryPage from './pages/CountryPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import SearchPage from './pages/SearchPage.jsx';

/** Scroll to the top on page changes, or to #section when the address has one. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <div className="app">
      <ScrollManager />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header showSearch={!isHome} />
      <div id="main" className="app-main">
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/continent/:slug" element={<ContinentPage />} />
          <Route path="/country/:code" element={<CountryPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}
