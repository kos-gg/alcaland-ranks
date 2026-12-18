import { Link2, Shield, Users } from 'lucide-react';
import { FirstLadder } from '@/features/views/components/first-ladder/first-ladder.tsx';
import { StartOption } from '@/features/views/components/first-ladder/start-option.tsx';
import { EmptyStateProps } from '@/features/views/components/views-page/views-page.tsx';
import { ForeverExampleLadder } from './forever-example-ladder.tsx';

/** A signed-in Forever user with no ladder: their friends, their guild, or a friend's link. */
export function ForeverFirstLadder({ onCreate }: Readonly<EmptyStateProps>) {
  return (
    <FirstLadder
      title="Start your first ladder"
      text="Keep up with your group on the road to 60: who levels fastest, their gear and their talents."
      example={<ForeverExampleLadder />}
    >
      <StartOption
        icon={<Users />}
        title="Track your friends"
        text="Add the characters you play with, by name, surname and region."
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
