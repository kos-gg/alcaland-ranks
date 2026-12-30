import { useEffect, useState } from 'react';
import { requestPasswordReset } from '@/features/auth/passwordResetApi.ts';
import { AuthLayout } from './AuthLayout.tsx';
import { BrandMark } from './BrandMark.tsx';
import { failureText } from './model/account-errors.ts';
import { anotherLinkText, secondsUntilAnotherLink } from './model/another-link.ts';
import './auth-controls.css';

interface PasswordResetSentPageProps {
  email: string;
  onUseAnother: () => void;
}

export const PasswordResetSentPage = ({
  email,
  onUseAnother,
}: Readonly<PasswordResetSentPageProps>) => {
  const [requestedAt, setRequestedAt] = useState(Date.now);
  const [now, setNow] = useState(requestedAt);
  const [isSending, setIsSending] = useState(false);
  const [isSentAgain, setIsSentAgain] = useState(false);
  const [error, setError] = useState<string>();
  const secondsLeft = secondsUntilAnotherLink(requestedAt, now);
  const isWaiting = secondsLeft > 0;

  useEffect(() => {
    if (!isWaiting) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [isWaiting]);

  const handleAnotherLink = async () => {
    setError(undefined);
    setIsSentAgain(false);
    setIsSending(true);
    try {
      await requestPasswordReset(email);
      const sentAt = Date.now();
      setRequestedAt(sentAt);
      setNow(sentAt);
      setIsSentAgain(true);
    } catch (err) {
      setError(failureText(err));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AuthLayout
      mark={<BrandMark />}
      title="Check your email"
      lead={
        <>
          If there's an account with <strong>{email}</strong>, we'll send it a link to choose a new
          password.
        </>
      }
    >
      {isSentAgain && (
        <p className="auth-notice" role="status">
          We've sent your request again. If a new email arrives, use the link in that one.
        </p>
      )}
      {error && (
        <p className="auth-notice auth-notice--error" role="alert">
          {error}
        </p>
      )}
      <div className="auth-card">
        <ul className="auth-list">
          <li>The link works once and lasts 1 hour.</li>
          <li>Check your spam folder too.</li>
          <li>
            Some older accounts have no email. If yours is one of them, ask an admin to change your
            password.
          </li>
        </ul>
        <button
          type="button"
          className="auth-btn auth-btn--quiet"
          disabled={isWaiting || isSending}
          onClick={handleAnotherLink}
        >
          {isSending ? 'Sending…' : anotherLinkText(secondsLeft)}
        </button>
      </div>
      <p className="auth-alternative">
        Wrong email?{' '}
        <button type="button" className="auth-link" onClick={onUseAnother}>
          Use another one
        </button>
      </p>
    </AuthLayout>
  );
};
