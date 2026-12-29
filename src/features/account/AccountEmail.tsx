import { useAccount } from './useAccount.ts';
import './AccountEmail.css';

export const AccountEmail = ({ username }: Readonly<{ username: string }>) => {
  const { account, hasFailed } = useAccount(username);

  if (hasFailed) return "Couldn't load your email. Reload the page to try again.";
  if (!account) return null;
  if (account.email) return account.email;

  return (
    <>
      No email
      <p className="account-email-hint">If you forget your password, ask an admin to change it.</p>
    </>
  );
};
