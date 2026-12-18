import logo from '@/games/wow/forever/assets/logo.webp';
import { GameIntro } from '@/features/views/components/game-intro/game-intro.tsx';
import { ForeverExampleLadder } from './forever-example-ladder.tsx';
import { ForeverPeeks } from './forever-peeks.tsx';

const STEPS = [
  {
    title: 'Create a ladder',
    text: 'Add characters by name, surname and region, or add your guild and let its roster fill the ladder.',
  },
  {
    title: 'Keep up with them',
    text: 'Levels, gear and talents update on their own every couple of hours, and each update shows who moved ahead.',
  },
  {
    title: 'Share it',
    text: 'Send the link, invite friends to own it with you, or let them follow it from their own list.',
  },
];

/** What a visitor who isn't signed in sees on Forever: an adventure to follow, not a race. */
export function ForeverIntro() {
  return (
    <GameIntro
      logo={logo}
      logoAlt="World of Warcraft: Forever"
      title="Follow your group's adventure"
      text="Add your friends or your whole guild and keep up with them on the road to level 60: who levels fastest, the gear they wear, their professions and their talents."
      note="Free. Character data comes from Blizzard and updates on its own every couple of hours."
      from="/wow-forever"
      example={<ForeverExampleLadder />}
      steps={STEPS}
    >
      <ForeverPeeks />
    </GameIntro>
  );
}
