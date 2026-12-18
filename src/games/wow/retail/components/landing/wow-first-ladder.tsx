import { Link2, Shield, Users } from 'lucide-react';
import { FirstLadder } from '@/features/views/components/first-ladder/first-ladder.tsx';
import { StartOption } from '@/features/views/components/first-ladder/start-option.tsx';
import { EmptyStateProps } from '@/features/views/components/views-page/views-page.tsx';
import { ExampleLadder } from './example-ladder.tsx';

/** A signed-in Retail user with no ladder: their friends, their guild, or a friend's link. */
export function WowFirstLadder({ onCreate }: Readonly<EmptyStateProps>) {
  return (
    <FirstLadder
      title="Start your first ladder"
      text="See who's climbing this season: every Mythic+ score in your group, and who moved up since yesterday."
      example={<ExampleLadder />}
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
