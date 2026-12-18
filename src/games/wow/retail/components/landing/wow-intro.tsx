import logo from '@/games/wow/retail/assets/logo.webp';
import { GameIntro } from '@/features/views/components/game-intro/game-intro.tsx';
import { ExampleLadder } from './example-ladder.tsx';
import { WowPeeks } from './wow-peeks.tsx';
import './wow-intro.css';

const STEPS = [
  {
    title: 'Create a ladder',
    text: 'Pick characters by name and realm, or add a whole guild and let its roster fill the ladder.',
  },
  {
    title: 'Watch it move',
    text: "Scores update every couple of hours, and each update shows who moved up or down. Sync by hand when you can't wait.",
  },
  {
    title: 'Share it',
    text: 'Send the link, invite friends to own it with you, or let them follow it from their own list.',
  },
];

/** What a visitor who isn't signed in sees on Retail. */
export function WowIntro({ season }: Readonly<{ season: string | undefined }>) {
  return (
    <GameIntro
      logo={logo}
      logoAlt="World of Warcraft: Midnight"
      title="Mythic+ ladders for your group"
      text={
        <>
          Add your characters or a whole guild and see who climbs, key by key, through{' '}
          {season ? <span className="wow-intro-season">{season}</span> : 'the season'}.
        </>
      }
      note="Free. Scores come from Raider.IO and update on their own every couple of hours."
      from="/wow"
      example={<ExampleLadder />}
      steps={STEPS}
    >
      <WowPeeks />
    </GameIntro>
  );
}
