import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { requestAccount } from '@/features/auth/registrationApi.ts';
import { ApiError, hasErrorCode } from '@/shared/api/ApiError.ts';
import { AuthField } from './AuthField.tsx';
import { AuthLayout } from './AuthLayout.tsx';
import { SignupSteps } from './SignupSteps.tsx';

const failureText = (err: unknown): string => {
  if (hasErrorCode(err, 'TOO_MANY_REGISTRATIONS'))
    return "We aren't taking new requests right now. Try again another day.";
  if (err instanceof ApiError && err.statusCode === 429)
    return 'Too many attempts. Wait a minute and try again.';
  return 'Unable to connect to the server. Try again later.';
};

export const RequestAccountPage = () => {
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string>();
  const [failure, setFailure] = useState<string>();
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEmailError(undefined);
    setFailure(undefined);
    setIsSending(true);
    try {
      await requestAccount(email);
      setIsSent(true);
    } catch (err) {
      if (hasErrorCode(err, 'INVALID_EMAIL'))
        setEmailError('Enter a valid email, like name@example.com.');
      else setFailure(failureText(err));
    } finally {
      setIsSending(false);
    }
  };

  if (isSent) {
    return (
      <AuthLayout
        mark={<SignupSteps current="We review it" />}
        title="Request received"
        lead={
          <>
            If it's approved, we'll email a link to <strong>{email}</strong>
          </>
        }
      >
        <div className="auth-card">
          <ul className="auth-list">
            <li>A person reviews each request, so the email won't arrive right away.</li>
            <li>Check your spam folder too.</li>
            <li>If you already have an account, you can sign in now.</li>
          </ul>
          <Link to="/login" state={state} className="auth-btn auth-btn--quiet">
            Sign in
          </Link>
        </div>
        <p className="auth-alternative">
          Wrong email?{' '}
          <button type="button" className="auth-link" onClick={() => setIsSent(false)}>
            Use another one
          </button>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      mark={<SignupSteps current="Request" />}
      title="Request an account"
      lead="We review requests by hand. If yours is approved, we'll email you a link to create your account."
    >
      {failure && (
        <p className="auth-notice auth-notice--error" role="alert">
          {failure}
        </p>
      )}
      <form onSubmit={handleSubmit} className="auth-card">
        <AuthField
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          error={emailError}
        />
        <button type="submit" className="auth-btn" disabled={isSending}>
          Request account
        </button>
      </form>
      <p className="auth-alternative">
        Already have an account?{' '}
        <Link to="/login" state={state} className="auth-link">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};
