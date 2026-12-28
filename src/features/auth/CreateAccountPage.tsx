import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks.ts';
import { setTokens } from '@/app/authSlice.ts';
import { login } from '@/features/auth/authApi.ts';
import { createAccount } from '@/features/auth/registrationApi.ts';
import { AuthField } from './AuthField.tsx';
import { AuthLayout } from './AuthLayout.tsx';
import { BrandMark } from './BrandMark.tsx';
import { InvalidLinkPage } from './InvalidLinkPage.tsx';
import { PasswordRulesText } from './PasswordRulesText.tsx';
import { SignupSteps } from './SignupSteps.tsx';
import { CreationRejection, creationRejection } from './model/registration-errors.ts';

export const CreateAccountPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rejection, setRejection] = useState<CreationRejection>();
  const [showsUsernameRules, setShowsUsernameRules] = useState(false);
  const [showsPasswordRules, setShowsPasswordRules] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [rejectedToken, setRejectedToken] = useState<string>();

  const showRejection = (rejected: CreationRejection, sentToken: string) => {
    setRejection(rejected);
    if (rejected.kind === 'link') setRejectedToken(sentToken);
    if (rejected.kind === 'username' && rejected.breaksRules) setShowsUsernameRules(true);
    if (rejected.kind === 'password' && rejected.breaksRules) setShowsPasswordRules(true);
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

  if (rejection?.kind === 'email-registered') {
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
    setRejection(undefined);
    setIsCreating(true);
    try {
      await createAccount(token, username, password);
    } catch (err) {
      showRejection(creationRejection(err, password), token);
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
      {rejection?.kind === 'failure' && (
        <p className="auth-notice auth-notice--error" role="alert">
          {rejection.text}
        </p>
      )}
      <form onSubmit={handleSubmit} className="auth-card">
        <AuthField
          label="Username"
          type="text"
          value={username}
          onChange={(value) => setUsername(value.toLowerCase())}
          autoComplete="username"
          error={rejection?.kind === 'username' ? rejection.text : undefined}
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
          error={rejection?.kind === 'password' ? rejection.text : undefined}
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
