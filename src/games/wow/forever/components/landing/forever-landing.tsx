import logo from '@/games/wow/forever/assets/logo.webp';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';
import { ViewsPage } from '@/features/views/components/views-page/views-page.tsx';
import { CreateForeverView } from './create-forever-view.tsx';
import { ForeverFirstLadder } from './forever-first-ladder.tsx';
import { ForeverIntro } from './forever-intro.tsx';

const FOREVER_COPY = {
  members: 'Characters',
  emptyTitle: 'Start your first ladder',
  emptyText:
    'Add the characters you play with, or pull in a whole guild, and see who comes out on top.',
  signedOutTitle: "Track your group's Forever ladder",
  signedOutText:
    'Build a ladder from your characters or a whole guild and follow every level and item upgrade they make.',
};

export function ForeverLanding() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (!isAuthenticated) return <ForeverIntro />;

  return (
    <ViewsPage
      mark={logo}
      title="Forever ladder tracker"
      copy={FOREVER_COPY}
      CreateDialog={CreateForeverView}
      EmptyState={ForeverFirstLadder}
    />
  );
}
