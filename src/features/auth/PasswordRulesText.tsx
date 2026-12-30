import { PasswordRule } from './PasswordRule.tsx';
import { passwordRules } from './model/password-rules.ts';

export const PasswordRulesText = ({ password }: Readonly<{ password: string }>) => {
  const { isLong, hasEight, hasNumber, hasLowercase } = passwordRules(password);

  return (
    <>
      At least <PasswordRule isMet={isLong}>15 characters</PasswordRule>, or at least{' '}
      <PasswordRule isMet={hasEight}>8 characters</PasswordRule> with{' '}
      <PasswordRule isMet={hasNumber}>a number</PasswordRule> and{' '}
      <PasswordRule isMet={hasLowercase}>a lowercase letter</PasswordRule>.
    </>
  );
};
