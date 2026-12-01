import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GlobeIcon } from '../components/icons.jsx';

export default function NotFoundPage({ title = "We couldn't find that page", message = 'Check the address or search again.' }) {
  useEffect(() => {
    document.title = 'Not found – Nationprofile';
  }, []);

  return (
    <main className="container page-body not-found">
      <GlobeIcon size={48} />
      <h1>{title}</h1>
      <p className="muted">{message}</p>
      <Link to="/" className="button button--primary">
        Back to search
      </Link>
    </main>
  );
}
