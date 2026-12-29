import { AccountSection } from './AccountSection.tsx';
import { GameLaddersRow } from './GameLaddersRow.tsx';
import { maxOwnLadders } from './model/game-ladders.ts';
import { useAccount } from './useAccount.ts';
import { useGameLadders } from './useGameLadders.ts';
import './AccountLadders.css';

export const AccountLadders = ({ username }: Readonly<{ username: string }>) => {
  const { account, isLoading } = useAccount(username);
  const { games, hasFailed } = useGameLadders(username);
  const max = account ? maxOwnLadders(account.roles) : null;

  return (
    <AccountSection
      title="Ladders"
      description={max === null ? undefined : `You can own up to ${max} in each game.`}
    >
      {hasFailed && (
        <p className="account-ladders-text">
          Couldn't load your ladders. Reload the page to try again.
        </p>
      )}
      {games && !isLoading && (
        <table className="account-ladders-table">
          <thead>
            <tr>
              <th scope="col">Game</th>
              <th scope="col">Yours</th>
              <th scope="col">Following</th>
            </tr>
          </thead>
          <tbody>
            {games.map((ladders) => (
              <GameLaddersRow key={ladders.game.slug} ladders={ladders} max={max} />
            ))}
          </tbody>
        </table>
      )}
    </AccountSection>
  );
};
