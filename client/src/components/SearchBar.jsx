import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllCountries } from '../api/client.js';
import { continentVars } from '../lib/colors.js';
import { matchCountries, splitMatch } from '../lib/search.js';
import Flag from './Flag.jsx';
import { ArrowRightIcon, SearchIcon } from './icons.jsx';

/**
 * Country search with suggestions (an ARIA combobox). The country list is loaded
 * once and filtered in the browser, so typing never waits for the server.
 */
export default function SearchBar({ variant = 'hero', autoFocus = false }) {
  const navigate = useNavigate();
  const id = useId();
  const listId = `${id}-list`;
  const wrapper = useRef(null);

  const [countries, setCountries] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const loadCountries = () => {
    if (countries?.length) return;
    getAllCountries().then(setCountries, (err) => setLoadError(err.message));
  };

  useEffect(() => {
    if (autoFocus) loadCountries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close when clicking anywhere else.
  useEffect(() => {
    const onPointerDown = (e) => {
      if (!wrapper.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const results = useMemo(() => matchCountries(countries ?? [], query), [countries, query]);
  const showList = open && query.trim().length > 0;

  const choose = (country) => {
    setQuery('');
    setOpen(false);
    navigate(`/country/${country.code}`);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && showList && results[active]) {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  let status = null;
  if (loadError) status = loadError;
  else if (!countries) status = 'Loading countries…';
  else if (countries.length === 0) status = 'No countries yet. The server is still filling its database, try again in a minute.';
  else if (results.length === 0) status = `No country matches "${query.trim()}".`;

  return (
    <div className={`search search--${variant}`} ref={wrapper}>
      <label htmlFor={`${id}-input`} className="visually-hidden">
        Search countries
      </label>
      <div className={`search__box ${showList ? 'search__box--open' : ''}`}>
        <SearchIcon size={variant === 'hero' ? 22 : 18} className="search__icon" />
        <input
          id={`${id}-input`}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && results[active] ? `${id}-opt-${active}` : undefined}
          placeholder={variant === 'hero' ? 'Search for a country, e.g. Japan' : 'Search another country'}
          autoComplete="off"
          autoFocus={autoFocus}
          value={query}
          onFocus={() => {
            loadCountries();
            setOpen(true);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        {variant === 'hero' && <kbd className="search__kbd">Esc</kbd>}
      </div>

      {showList && (
        <div className="search__panel">
          <ul id={listId} role="listbox" aria-label="Matching countries" className="search__list">
            {results.map((country, i) => {
              const [before, match, after] = splitMatch(country.name, query);
              return (
                <li
                  key={country.code}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={`search__option ${i === active ? 'is-active' : ''}`}
                  style={continentVars(country.region)}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => {
                    e.preventDefault(); // keep focus in the input
                    choose(country);
                  }}
                >
                  <Flag country={country} />
                  <span className="search__name">
                    {before}
                    <strong>{match}</strong>
                    {after}
                  </span>
                  <span className="region-pill">{country.region}</span>
                  {i === active && <ArrowRightIcon size={18} className="search__arrow" />}
                </li>
              );
            })}
          </ul>
          {status && results.length === 0 && (
            <p className="search__status" role="status">
              {status}
            </p>
          )}
          {variant === 'hero' && results.length > 0 && (
            <p className="search__hint">Use ↑ ↓ to move, Enter to open. Also matches other names like "UK" or "Ivory Coast".</p>
          )}
        </div>
      )}
    </div>
  );
}
