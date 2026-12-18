import { Queue } from '@/games/lol/api/lol-types.ts';
import './queue-badge.css';

const QUEUE_NAME: Record<Queue, string> = {
  solo: 'Ranked Solo/Duo',
  flex: 'Ranked Flex',
};

/** Which queue a ladder is ranked by, beside its name. */
export function QueueBadge({ queue }: Readonly<{ queue: Queue }>) {
  return <span className="lol-queue-badge">{QUEUE_NAME[queue]}</span>;
}
