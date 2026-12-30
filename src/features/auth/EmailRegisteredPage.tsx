import { Link } from 'react-router-dom';
import { AuthLayout } from './AuthLayout.tsx';
import { BrandMark } from './BrandMark.tsx';
import './auth-controls.css';

export const EmailRegisteredPage = () => (
  <AuthLayout
    mark={<BrandMark />}
    title="You already have an account"
    lead="The email this link was sent to is already registered. Sign in with the username you chose."
  >
    <div className="auth-card">
      <Link to="/login" className="auth-btn">
        Sign in
      </Link>
    </div>
  </AuthLayout>
);
