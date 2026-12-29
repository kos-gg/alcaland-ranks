import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { requestAccount } from '@/features/auth/registrationApi.ts';
import { AuthField } from './AuthField.tsx';
import { AuthLayout } from './AuthLayout.tsx';
import { SignupSteps } from './SignupSteps.tsx';
import { RequestRejection, requestRejection } from './model/registration-errors.ts';
import './auth-controls.css';

export const RequestAccountPage = () => {
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [rejection, setRejection] = useState<RequestRejection>();
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRejection(undefined);
    setIsSending(true);
    try {
      await requestAccount(email);
      setIsSent(true);
    } catch (err) {
      setRejection(requestRejection(err));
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
            <li>
              If you already have an account, this won't send you an email. Sign in or{' '}
              <Link to="/password-reset" state={state} className="auth-link">
                reset your password
              </Link>
              .
            </li>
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
      {rejection?.kind === 'failure' && (
        <p className="auth-notice auth-notice--error" role="alert">
          {rejection.text}
        </p>
      )}
      <form onSubmit={handleSubmit} className="auth-card">
        <AuthField
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          error={rejection?.kind === 'email' ? rejection.text : undefined}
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
