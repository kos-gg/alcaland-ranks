import { useState } from 'react';
import { Link2, Users } from 'lucide-react';
import { Queue } from '@/games/lol/api/lol-types.ts';
import { FirstLadder } from '@/features/views/components/first-ladder/first-ladder.tsx';
import { StartOption } from '@/features/views/components/first-ladder/start-option.tsx';
import { EmptyStateProps } from '@/features/views/components/views-page/views-page.tsx';
import { LolExampleLadder } from './lol-example-ladder.tsx';

/** A signed-in LoL user with no ladder: the players they queue with, or a friend's link. */
export function LolFirstLadder({ onCreate }: Readonly<EmptyStateProps>) {
  const [queue, setQueue] = useState<Queue>('solo');

  return (
    <FirstLadder
      title="Start your first ladder"
      text="See who climbs fastest in your group: every rank and LP won or lost, in Solo/Duo and Flex."
      example={<LolExampleLadder queue={queue} onQueue={setQueue} />}
    >
      <StartOption
        icon={<Users />}
        title="Track your friends"
        text="Add the players you queue with, by Riot ID."
        onStart={() => onCreate()}
      />
      <StartOption
        icon={<Link2 />}
        title="Got a link from a friend?"
        text="Open it to follow their ladder, or to own it with them if they invited you."
      />
    </FirstLadder>
  );
}
