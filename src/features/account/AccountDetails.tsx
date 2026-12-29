import { AccountEmail } from './AccountEmail.tsx';
import { AccountRow } from './AccountRow.tsx';
import './AccountDetails.css';

export const AccountDetails = ({ username }: Readonly<{ username: string }>) => (
  <dl className="account-details">
    <AccountRow label="Username">{username}</AccountRow>
    <AccountRow label="Email">
      <AccountEmail username={username} />
    </AccountRow>
  </dl>
);
