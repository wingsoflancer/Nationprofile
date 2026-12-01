import { Link } from 'react-router-dom';
import { continentVars } from '../lib/colors.js';
import Card from './Card.jsx';
import Flag from './Flag.jsx';
import { MapIcon } from './icons.jsx';

export default function NeighboursCard({ name, overview }) {
  const neighbours = overview.data.neighbours ?? [];
  return (
    <Card id="neighbours" title="Neighbours" icon={<MapIcon />} className="card--pink" section={overview}>
      {neighbours.length === 0 ? (
        <p className="muted">{name} has no land borders.</p>
      ) : (
        <ul className="neighbours">
          {neighbours.map((n) => (
            <li key={n.code}>
              <Link to={`/country/${n.code}`} className="neighbour" style={continentVars(n.region)}>
                <Flag country={n} />
                {n.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
