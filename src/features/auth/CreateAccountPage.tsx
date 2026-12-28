import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks.ts';
import { setTokens } from '@/app/authSlice.ts';
import { login } from '@/features/auth/authApi.ts';
import { createAccount } from '@/features/auth/registrationApi.ts';
import { ApiError } from '@/shared/api/ApiError.ts';
import { AuthField } from './AuthField.tsx';
import { AuthLayout } from './AuthLayout.tsx';
import { BrandMark } from './BrandMark.tsx';
import { InvalidLinkPage } from './InvalidLinkPage.tsx';
import { PasswordRulesText } from './PasswordRulesText.tsx';
import { SignupSteps } from './SignupSteps.tsx';
import { meetsPasswordRules } from './model/password-rules.ts';

export const CreateAccountPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [usernameError, setUsernameError] = useState<string>();
  const [passwordError, setPasswordError] = useState<string>();
  const [failure, setFailure] = useState<string>();
  const [showsUsernameRules, setShowsUsernameRules] = useState(false);
  const [showsPasswordRules, setShowsPasswordRules] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [rejectedToken, setRejectedToken] = useState<string>();
  const [isEmailRegistered, setIsEmailRegistered] = useState(false);

  const showRejection = (err: unknown, sentToken: string) => {
    const { code, statusCode } = err instanceof ApiError ? err : {};
    if (code === 'REGISTRATION_LINK_NOT_VALID') setRejectedToken(sentToken);
    else if (code === 'EMAIL_ALREADY_REGISTERED') setIsEmailRegistered(true);
    else if (code === 'USER_ALREADY_EXISTS')
      setUsernameError('That username is taken. Choose another.');
    else if (code === 'INVALID_USER_NAME') {
      setUsernameError("That username doesn't follow the rules.");
      setShowsUsernameRules(true);
    } else if (code === 'INVALID_PASSWORD' && meetsPasswordRules(password))
      setPasswordError('That password is too long. Use a shorter one.');
    else if (code === 'INVALID_PASSWORD') {
      setPasswordError("That password doesn't follow the rules.");
      setShowsPasswordRules(true);
    } else if (statusCode === 429) setFailure('Too many attempts. Wait a minute and try again.');
    else setFailure('Unable to connect to the server. Try again later.');
  };

  const signIn = async () => {
    try {
      dispatch(setTokens(await login(username, password)));
      navigate('/', { replace: true });
    } catch {
      navigate('/login', { replace: true, state: { createdUsername: username } });
    }
  };

  if (!token || token === rejectedToken) return <InvalidLinkPage />;

  if (isEmailRegistered) {
    return (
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
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUsernameError(undefined);
    setPasswordError(undefined);
    setFailure(undefined);
    setIsCreating(true);
    try {
      await createAccount(token, username, password);
    } catch (err) {
      showRejection(err, token);
      setIsCreating(false);
      return;
    }
    await signIn();
  };

  return (
    <AuthLayout
      mark={<SignupSteps current="Create account" />}
      title="Create your Alcaland Ranks account"
      lead="You're approved. Choose how you'll sign in."
    >
      {failure && (
        <p className="auth-notice auth-notice--error" role="alert">
          {failure}
        </p>
      )}
      <form onSubmit={handleSubmit} className="auth-card">
        <AuthField
          label="Username"
          type="text"
          value={username}
          onChange={(value) => setUsername(value.toLowerCase())}
          autoComplete="username"
          error={usernameError}
          rules={{
            text: 'Lowercase letters without accents, numbers and single hyphens inside, up to 39 characters.',
            isOpen: showsUsernameRules,
            onToggle: () => setShowsUsernameRules(!showsUsernameRules),
          }}
        />
        <AuthField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          error={passwordError}
          rules={{
            text: <PasswordRulesText password={password} />,
            isOpen: showsPasswordRules,
            onToggle: () => setShowsPasswordRules(!showsPasswordRules),
          }}
        />
        <button type="submit" className="auth-btn" disabled={isCreating}>
          {isCreating ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
};
