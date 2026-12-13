import { Link } from 'react-router-dom';
import { useGame } from '@/shared/game/game.ts';
import './guild-hint.css';

interface GuildHintProps {
  guildName: string;
  /** The ladder that already follows the guild. */
  trackedViewId: string | null;
  isAlreadyOwned: boolean;
}

/** What sending the form does with the guild: create its ladder, or join the one it has. */
export function GuildHint({ guildName, trackedViewId, isAlreadyOwned }: Readonly<GuildHintProps>) {
  const game = useGame();
  const name = <strong className="guild-hint-name">{guildName.trim()}</strong>;

  if (!trackedViewId) return <p className="form-hint">The whole roster is pulled in for you.</p>;

  if (isAlreadyOwned) {
    return (
      <p className="form-hint">
        You already have the ladder of {name}.{' '}
        <Link to={`/${game}/${trackedViewId}`}>Go to it</Link>.
      </p>
    );
  }

  return (
    <p className="form-hint">
      {name} already has a ladder. Join it to keep it in your list, or just{' '}
      <Link to={`/${game}/${trackedViewId}`}>go to it</Link>.
    </p>
  );
}
