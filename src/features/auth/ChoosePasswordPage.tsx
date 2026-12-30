import { FormEvent, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks.ts';
import { clearTokens } from '@/app/authSlice.ts';
import { resetPassword } from '@/features/auth/passwordResetApi.ts';
import { AuthField } from './AuthField.tsx';
import { AuthLayout } from './AuthLayout.tsx';
import { BrandMark } from './BrandMark.tsx';
import { InvalidLinkPage } from './InvalidLinkPage.tsx';
import { PasswordRulesText } from './PasswordRulesText.tsx';
import { ResetRejection, resetRejection } from './model/reset-errors.ts';
import './auth-controls.css';

export const ChoosePasswordPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const [password, setPassword] = useState('');
  const [rejection, setRejection] = useState<ResetRejection>();
  const [showsRules, setShowsRules] = useState(false);
  const [isChanging, setIsChanging] = useState(false);
  const [rejectedToken, setRejectedToken] = useState<string>();

  if (!token || token === rejectedToken) {
    return <InvalidLinkPage newLink={{ to: '/password-reset', text: 'Get another link' }} />;
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRejection(undefined);
    setIsChanging(true);
    try {
      await resetPassword(token, password);
      dispatch(clearTokens());
      navigate('/login', { replace: true, state: { isPasswordChanged: true } });
    } catch (err) {
      const rejected = resetRejection(err, password);
      setRejection(rejected);
      if (rejected.kind === 'link') setRejectedToken(token);
      if (rejected.kind === 'password' && rejected.breaksRules) setShowsRules(true);
      setIsChanging(false);
    }
  };

  return (
    <AuthLayout
      mark={<BrandMark />}
      title="Choose a new password"
      lead="You'll be signed out on all your devices."
    >
      {rejection?.kind === 'failure' && (
        <p className="auth-notice auth-notice--error" role="alert">
          {rejection.text}
        </p>
      )}
      <form onSubmit={handleSubmit} className="auth-card">
        <AuthField
          label="New password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          error={rejection?.kind === 'password' ? rejection.text : undefined}
          rules={{
            text: <PasswordRulesText password={password} />,
            isOpen: showsRules,
            onToggle: () => setShowsRules(!showsRules),
          }}
        />
        <button type="submit" className="auth-btn" disabled={isChanging}>
          {isChanging ? 'Changing password…' : 'Change password'}
        </button>
      </form>
    </AuthLayout>
  );
};
