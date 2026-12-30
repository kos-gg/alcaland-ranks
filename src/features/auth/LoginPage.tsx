import { useState, FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks';
import { setTokens } from '@/app/authSlice';
import { login } from '@/features/auth/authApi';
import { ApiError } from '@/shared/api/ApiError';
import { Spinner } from '@/shared/components/spinner';
import { AuthField } from './AuthField.tsx';
import { AuthLayout } from './AuthLayout.tsx';
import { BrandMark } from './BrandMark.tsx';
import './auth-controls.css';

interface LoginState {
  from?: string;
  createdUsername?: string;
  isPasswordChanged?: boolean;
}

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    from = '/',
    createdUsername,
    isPasswordChanged,
  } = (location.state as LoginState | null) ?? {};
  const [username, setUsername] = useState(createdUsername ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const { accessToken, refreshToken } = await login(username, password);
      dispatch(setTokens({ accessToken, refreshToken }));
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 401) {
        setError('Wrong username or password.');
      } else {
        setError('Unable to connect to the server. Try again later.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Spinner />
      <AuthLayout mark={<BrandMark />} title="Sign in to Alcaland Ranks">
        {createdUsername && !error && (
          <p className="auth-notice" role="status">
            Account created. Sign in to start.
          </p>
        )}
        {isPasswordChanged && !error && (
          <p className="auth-notice" role="status">
            Password changed. Sign in with the new one.
          </p>
        )}
        {error && (
          <p className="auth-notice auth-notice--error" role="alert">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} className="auth-card">
          <AuthField
            label="Username"
            type="text"
            value={username}
            onChange={setUsername}
            autoComplete="username"
          />
          <AuthField
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />
          <Link to="/password-reset" state={{ from }} className="auth-link auth-link--forgot">
            Forgot your password?
          </Link>
          <button type="submit" className="auth-btn" disabled={isLoading}>
            Sign in
          </button>
        </form>
        <p className="auth-alternative">
          New here?{' '}
          <Link to="/signup" state={{ from }} className="auth-link">
            Request an account
          </Link>
        </p>
      </AuthLayout>
    </>
  );
}
