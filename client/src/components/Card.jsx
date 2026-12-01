import { AlertIcon } from './icons.jsx';

/** "Source: World Bank · latest year with data shown" */
export function SourceBadge({ source, detail, light = false }) {
  if (!source) return null;
  return (
    <p className={`source ${light ? 'source--light' : ''}`}>
      Source:{' '}
      <a href={source.url} target="_blank" rel="noreferrer">
        {source.name}
      </a>
      {detail ? ` · ${detail}` : ''}
    </p>
  );
}

/** Shown inside a card when only that card's source failed. */
export function SectionError({ message, onRetry }) {
  return (
    <div className="section-error" role="alert">
      <div className="section-error__message">
        <AlertIcon size={22} />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button type="button" className="button button--outline" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

/**
 * A profile card with a coloured icon, a title, and a source line at the bottom.
 * If its section failed, the error replaces the body.
 */
export default function Card({ title, icon, tone, section, onRetry, sourceDetail, className = '', children, id }) {
  const failed = section?.status === 'error';
  return (
    <article id={id} className={`card ${className}`} style={tone} aria-labelledby={id ? `${id}-title` : undefined}>
      <div className="card__head">
        {icon && <span className="card__icon">{icon}</span>}
        <h2 id={id ? `${id}-title` : undefined} className="card__title">
          {title}
        </h2>
      </div>
      {failed ? <SectionError message={section.error} onRetry={onRetry} /> : children}
      <div className="card__foot">
        <SourceBadge source={section?.source} detail={failed ? null : sourceDetail} />
      </div>
    </article>
  );
}
