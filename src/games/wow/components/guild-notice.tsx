import { CircleCheck, Users } from 'lucide-react';
import { formatGuildName } from '@/games/wow/model/guild-name.ts';
import './guild-notice.css';

interface GuildNoticeProps {
  guildName: string;
  /** The ladder that already follows the guild. */
  trackedViewId: string | null;
  isAlreadyOwned: boolean;
}

/** What the form does with the guild: create its ladder, join the one it has, or just open it. */
export function GuildNotice({
  guildName,
  trackedViewId,
  isAlreadyOwned,
}: Readonly<GuildNoticeProps>) {
  if (!trackedViewId) return <p className="form-hint">The whole roster is pulled in for you.</p>;

  const name = <strong>{formatGuildName(guildName)}</strong>;

  if (isAlreadyOwned) {
    return (
      <div className="guild-notice guild-notice--owned" role="status">
        <CircleCheck className="guild-notice-icon" aria-hidden={true} />
        <p>{name} is already in your list</p>
      </div>
    );
  }

  return (
    <div className="guild-notice" role="status">
      <Users className="guild-notice-icon" aria-hidden={true} />
      <div>
        <p>{name} already has a ladder</p>
        <p className="guild-notice-detail">Join to keep it in your list.</p>
      </div>
    </div>
  );
}
