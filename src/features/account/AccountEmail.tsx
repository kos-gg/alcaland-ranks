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
            {account.email ? 'Used to reset your password.' : 'Forgot your password? Ask an admin.'}
          </p>
        </>
      )}
    </div>
  );
};
