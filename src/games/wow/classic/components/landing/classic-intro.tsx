import { useState } from 'react';
import logo from '@/games/wow/classic/assets/logo.webp';
import { ClassicMode } from '@/games/wow/classic/api/classic-types.ts';
import { GameIntro } from '@/features/views/components/game-intro/game-intro.tsx';
import { useClassicModeTheme } from '@/games/wow/classic/hooks/useClassicModeTheme.ts';
import { ClassicExampleLadder } from './classic-example-ladder.tsx';
import { ClassicPeeks } from './classic-peeks.tsx';

const STEPS = [
  {
    title: 'Create a ladder',
    text: 'Pick Hardcore or Era, then add characters by name, realm and region, or add your guild and let its roster fill the ladder.',
  },
  {
    title: 'Keep up with them',
    text: 'Levels, gear and talents update on their own every couple of hours, and each update shows who moved ahead and who died.',
  },
  {
    title: 'Share it',
    text: 'Send the link, invite friends to own it with you, or let them follow it from their own list.',
  },
];

/** What a visitor who isn't signed in sees on Classic: the road to 60, in the mode they pick. */
export function ClassicIntro() {
  const [mode, setMode] = useState<ClassicMode>('ERA_HARDCORE');
  // The page wears the look of the mode the example shows, as a ladder of it would.
  useClassicModeTheme(mode);

  return (
    <GameIntro
      logo={logo}
      logoAlt="World of Warcraft: Classic"
      title="Your group's road to 60"
      text="Add your characters or a whole guild, on Hardcore or Era, and follow every level they make, the gear they find and the talents they pick."
      note="Free. Character data comes from Blizzard and updates on its own every couple of hours."
      from="/wow-classic"
      example={<ClassicExampleLadder mode={mode} onMode={setMode} />}
      steps={STEPS}
    >
      <ClassicPeeks mode={mode} />
    </GameIntro>
  );
}
