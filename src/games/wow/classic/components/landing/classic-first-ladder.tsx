import { useState } from 'react';
import { Link2, Shield, Users } from 'lucide-react';
import { ClassicMode } from '@/games/wow/classic/api/classic-types.ts';
import { useClassicModeTheme } from '@/games/wow/classic/hooks/useClassicModeTheme.ts';
import { FirstLadder } from '@/features/views/components/first-ladder/first-ladder.tsx';
import { StartOption } from '@/features/views/components/first-ladder/start-option.tsx';
import { EmptyStateProps } from '@/features/views/components/views-page/views-page.tsx';
import { ClassicExampleLadder } from './classic-example-ladder.tsx';

/** A signed-in Classic user with no ladder: their friends, their guild, or a friend's link. */
export function ClassicFirstLadder({ onCreate }: Readonly<EmptyStateProps>) {
  const [mode, setMode] = useState<ClassicMode>('ERA_HARDCORE');
  useClassicModeTheme(mode);

  return (
    <FirstLadder
      title="Start your first ladder"
      text="Keep up with your group on Hardcore or Era: who levels fastest, the gear they find and the talents they pick."
      example={<ClassicExampleLadder mode={mode} onMode={setMode} />}
    >
      <StartOption
        icon={<Users />}
        title="Track your friends"
        text="Add the characters you play with, by name and realm."
        onStart={() => onCreate('characters')}
      />
      <StartOption
        icon={<Shield />}
        title="Add your guild"
        text="Name your guild and its whole roster fills the ladder, kept up to date on its own."
        onStart={() => onCreate('guild')}
      />
      <StartOption
        icon={<Link2 />}
        title="Got a link from a friend?"
        text="Open it to follow their ladder, or to own it with them if they invited you."
      />
    </FirstLadder>
  );
}
