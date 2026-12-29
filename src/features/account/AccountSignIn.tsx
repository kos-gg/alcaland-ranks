import { useState } from 'react';
import { AccountEmail } from './AccountEmail.tsx';
import { AccountRow } from './AccountRow.tsx';
import { AccountSection } from './AccountSection.tsx';
import { ChangePasswordDialog } from './ChangePasswordDialog.tsx';
import '@/features/views/components/shared/form-controls.css';
import './AccountSignIn.css';

export const AccountSignIn = ({ username }: Readonly<{ username: string }>) => {
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  return (
    <AccountSection title="Sign-in" description="How you get into Alcaland Ranks.">
      <dl className="account-sign-in">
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
          Changing it signs you out on your other devices.
        </AccountRow>
      </dl>
      {isChangingPassword && (
        <ChangePasswordDialog username={username} onClose={() => setIsChangingPassword(false)} />
      )}
    </AccountSection>
  );
};
