import { useAccount } from './useAccount.ts';
import './AccountEmail.css';

export const AccountEmail = ({ username }: Readonly<{ username: string }>) => {
  const { account, hasFailed } = useAccount(username);

  if (hasFailed) return "Couldn't load your email. Reload the page to try again.";

  return (
    <div className="account-email">
      {account && (
        <>
          <p className="account-email-address">{account.email ?? 'No email'}</p>
          <p>
            {account.email
              ? 'If you forget your password, the reset link goes here.'
              : 'If you forget your password, ask an admin to change it.'}
          </p>
        </>
      )}
    </div>
  );
};
