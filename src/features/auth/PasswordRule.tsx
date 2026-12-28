import { ReactNode } from 'react';
import './PasswordRule.css';

interface PasswordRuleProps {
  isMet: boolean;
  children: ReactNode;
}

export const PasswordRule = ({ isMet, children }: Readonly<PasswordRuleProps>) => (
  <span className={isMet ? 'password-rule--met' : undefined}>{children}</span>
);
