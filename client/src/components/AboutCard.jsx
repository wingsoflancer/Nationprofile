import Card from './Card.jsx';
import { BookIcon, ExternalIcon } from './icons.jsx';

export default function AboutCard({ section, onRetry }) {
  const d = section.data;
  return (
    <Card
      id="about"
      title="About"
      icon={<BookIcon />}
      className="card--amber"
      section={section}
      onRetry={onRetry}
    >
      {d && (
        <>
          <p className="about__text">{d.extract}</p>
          {d.pageUrl && (
            <a className="text-link" href={d.pageUrl} target="_blank" rel="noreferrer">
              Read the full article on Wikipedia <ExternalIcon />
            </a>
          )}
        </>
      )}
    </Card>
  );
}
