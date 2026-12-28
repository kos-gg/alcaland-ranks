import { ReactNode } from 'react';
import { passwordRules } from './model/password-rules.ts';
import './PasswordRulesText.css';

const Rule = ({ isMet, children }: Readonly<{ isMet: boolean; children: ReactNode }>) => (
  <span className={isMet ? 'password-rule--met' : undefined}>{children}</span>
);

export const PasswordRulesText = ({ password }: Readonly<{ password: string }>) => {
  const { isLong, hasEight, hasNumber, hasLowercase } = passwordRules(password);

  return (
    <>
      At least <Rule isMet={isLong}>15 characters</Rule>, or at least{' '}
      <Rule isMet={hasEight}>8 characters</Rule> with <Rule isMet={hasNumber}>a number</Rule> and{' '}
      <Rule isMet={hasLowercase}>a lowercase letter</Rule>.
    </>
  );
};
