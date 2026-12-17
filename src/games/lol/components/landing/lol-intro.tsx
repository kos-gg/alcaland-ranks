import { useState } from 'react';
import logo from '@/games/lol/assets/logo.webp';
import { Queue } from '@/games/lol/api/lol-types.ts';
import { GameIntro } from '@/features/views/components/game-intro/game-intro.tsx';
import { LolExampleLadder } from './lol-example-ladder.tsx';
import { LolPeeks } from './lol-peeks.tsx';

const STEPS = [
  {
    title: 'Create a ladder',
    text: 'Add players by Riot ID, name and tag, with an alias if you know them by another name.',
  },
  {
    title: 'Keep up with them',
    text: 'Ranks, LP and recent games update on their own every couple of hours, in Solo/Duo and Flex.',
  },
  {
    title: 'Share it',
    text: 'Send the link, invite friends to own it with you, or let them follow it from their own list.',
  },
];

/** What a visitor who isn't signed in sees on LoL: the ranked climb, in the queue they pick. */
export function LolIntro() {
  const [queue, setQueue] = useState<Queue>('solo');

  return (
    <GameIntro
      logo={logo}
      logoAlt="League of Legends"
      title="Your group's ranked climb"
      text="Add the Riot IDs you queue with and follow every LP won and lost, in Solo/Duo and Flex, with the champions and roles behind it."
      note="Free. Ranked data comes from Riot and updates on its own every couple of hours."
      from="/lol"
      example={<LolExampleLadder queue={queue} onQueue={setQueue} />}
      steps={STEPS}
    >
      <LolPeeks queue={queue} />
    </GameIntro>
  );
}
