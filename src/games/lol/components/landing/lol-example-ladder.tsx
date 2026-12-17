import { Queue } from '@/games/lol/api/lol-types.ts';
import { QueueToggle } from '@/games/lol/components/shared/queue-toggle.tsx';
import { LolLadder } from '@/games/lol/components/view-detail/lol-ladder.tsx';
import { QueueBadge } from '@/games/lol/components/view-detail/queue-badge.tsx';
import { EXAMPLE_LADDER } from './example-ladder.ts';
import './lol-example-ladder.css';

interface LolExampleLadderProps {
  queue: Queue;
  onQueue: (queue: Queue) => void;
}

/** The real ladder, on a made-up group, in the queue picked above it, to look at only. */
export function LolExampleLadder({ queue, onQueue }: Readonly<LolExampleLadderProps>) {
  return (
    <div className="lol-example">
      <QueueToggle queue={queue} onSelect={onQueue} label="Queue of the example" />
      <figure className="lol-example-figure" aria-labelledby="lol-example-name">
        <figcaption className="lol-example-head">
          <span id="lol-example-name" className="lol-title lol-example-name">
            {EXAMPLE_LADDER.name}
          </span>
          <QueueBadge queue={queue} />
          <span className="lol-example-badge">Example</span>
        </figcaption>
        <LolLadder
          players={EXAMPLE_LADDER.players}
          cachedPlayers={EXAMPLE_LADDER.snapshot}
          pending={[]}
          queue={queue}
          onQueueChange={onQueue}
          expandable={false}
        />
      </figure>
    </div>
  );
}
