import { Link } from 'react-router-dom';
import './BrandMark.css';

export const BrandMark = () => (
  <Link to="/" className="brand-mark" aria-label="Alcaland Ranks, home">
    <svg viewBox="0 0 24 24" aria-hidden={true}>
      <rect x="3" y="13" width="4.5" height="8" rx="1" opacity="0.45" />
      <rect x="9.75" y="8" width="4.5" height="13" rx="1" opacity="0.7" />
      <rect x="16.5" y="3" width="4.5" height="18" rx="1" />
    </svg>
  </Link>
);
