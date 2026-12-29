import { Link } from 'react-router-dom';
import { formatOwnCount, maxOwnLadders } from './model/ladder-counts.ts';
import { useAccount } from './useAccount.ts';
import { useLadderCounts } from './useLadderCounts.ts';
import './AccountLadders.css';

export const AccountLadders = ({ username }: Readonly<{ username: string }>) => {
  const { account } = useAccount(username);
  const { counts, hasFailed } = useLadderCounts(username);
  const max = account ? maxOwnLadders(account.roles) : null;

  return (
    <section className="account-ladders" aria-labelledby="account-ladders-title">
      <h2 id="account-ladders-title" className="account-ladders-title">
        Your ladders
      </h2>
      {max !== null && (
        <p className="account-ladders-text">You can own up to {max} in each game.</p>
      )}
      {hasFailed && (
        <p className="account-ladders-text">
          Couldn't load your ladders. Reload the page to try again.
        </p>
      )}
      {counts && (
        <table className="account-ladders-table">
          <thead>
            <tr>
              <th scope="col">Game</th>
              <th scope="col">Yours</th>
              <th scope="col">Following</th>
            </tr>
          </thead>
          <tbody>
            {counts.map(({ game, label, own, followed }) => (
              <tr key={game}>
                <th scope="row">
                  <Link to={`/${game}`} className="account-ladders-game">
                    {label}
                  </Link>
                </th>
                <td>{formatOwnCount(own, max)}</td>
                <td>{followed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
};
