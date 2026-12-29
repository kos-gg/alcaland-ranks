import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { requestPasswordReset } from '@/features/auth/passwordResetApi.ts';
import { AuthField } from './AuthField.tsx';
import { AuthLayout } from './AuthLayout.tsx';
import { BrandMark } from './BrandMark.tsx';
import { PasswordResetSentPage } from './PasswordResetSentPage.tsx';
import { failureText } from './model/account-errors.ts';
import './auth-controls.css';

export const RequestPasswordResetPage = () => {
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(undefined);
    setIsSending(true);
    try {
      await requestPasswordReset(email);
      setIsSent(true);
    } catch (err) {
      setError(failureText(err));
    } finally {
      setIsSending(false);
    }
  };

  if (isSent) return <PasswordResetSentPage email={email} onUseAnother={() => setIsSent(false)} />;

  return (
    <AuthLayout
      mark={<BrandMark />}
      title="Reset your password"
      lead="Enter the email of your account and we'll send you a link to choose a new one."
    >
      {error && (
        <p className="auth-notice auth-notice--error" role="alert">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit} className="auth-card">
        <AuthField
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
        />
        <button type="submit" className="auth-btn" disabled={isSending}>
          {isSending ? 'Sending…' : 'Send link'}
        </button>
      </form>
      <p className="auth-alternative">
        Remembered it?{' '}
        <Link to="/login" state={state} className="auth-link">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};
