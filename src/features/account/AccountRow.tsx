import { ReactNode } from 'react';
import './AccountRow.css';

interface AccountRowProps {
  label: string;
  action?: ReactNode;
  children: ReactNode;
}

export const AccountRow = ({ label, action, children }: Readonly<AccountRowProps>) => (
  <div className="account-row">
    <dt className="account-row-label">{label}</dt>
    <dd className="account-row-value">{children}</dd>
    {action && <dd className="account-row-action">{action}</dd>}
  </div>
);
