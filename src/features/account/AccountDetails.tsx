import { useState } from 'react';
import { AccountEmail } from './AccountEmail.tsx';
import { AccountRow } from './AccountRow.tsx';
import { ChangePasswordDialog } from './ChangePasswordDialog.tsx';
import '@/features/views/components/shared/form-controls.css';
import './AccountDetails.css';

export const AccountDetails = ({ username }: Readonly<{ username: string }>) => {
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  return (
    <>
      <dl className="account-details">
        <AccountRow label="Username">{username}</AccountRow>
        <AccountRow label="Email">
          <AccountEmail username={username} />
        </AccountRow>
        <AccountRow
          label="Password"
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setIsChangingPassword(true)}
            >
              Change password
            </button>
          }
        >
          <span aria-label="Hidden" role="img">
            ••••••••
          </span>
        </AccountRow>
      </dl>
      {isChangingPassword && (
        <ChangePasswordDialog username={username} onClose={() => setIsChangingPassword(false)} />
      )}
    </>
  );
};
