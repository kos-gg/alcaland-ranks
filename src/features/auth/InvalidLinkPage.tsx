import { Link } from 'react-router-dom';
import { AuthLayout } from './AuthLayout.tsx';
import { BrandMark } from './BrandMark.tsx';
import './auth-controls.css';

interface InvalidLinkPageProps {
  newLink: { to: string; text: string };
}

export const InvalidLinkPage = ({ newLink }: Readonly<InvalidLinkPageProps>) => (
  <AuthLayout
    mark={<BrandMark />}
    title="This link doesn't work"
    lead="It has expired, has already been used or was replaced by a newer one."
  >
    <div className="auth-card">
      <p className="auth-card-text">
        If we've sent you more than one email, open the link in the latest.
      </p>
      <Link to={newLink.to} className="auth-btn">
        {newLink.text}
      </Link>
      <Link to="/login" className="auth-btn auth-btn--quiet">
        Sign in
      </Link>
    </div>
  </AuthLayout>
);
