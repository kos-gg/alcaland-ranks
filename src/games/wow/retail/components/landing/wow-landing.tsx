import logo from '@/games/wow/retail/assets/logo.webp';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';
import { useStaticData } from '@/games/wow/retail/hooks/useStaticData.ts';
import { ViewsPage } from '@/features/views/components/views-page/views-page.tsx';
import { CreateWowView } from '@/games/wow/retail/components/landing/create-wow-view.tsx';
import { WowIntro } from './wow-intro.tsx';
import { WowFirstLadder } from './wow-first-ladder.tsx';

const WOW_COPY = {
  members: 'Characters',
  emptyTitle: 'Start your first ladder',
  emptyText:
    "Track the characters you play with, or pull in a whole guild, and see who's climbing this season.",
  signedOutTitle: "Track your group's Mythic+ climb",
  signedOutText:
    'Build a ladder from your characters or a whole guild and follow every score through the season.',
};

export function WowLanding() {
  const { data: season } = useStaticData();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (!isAuthenticated) return <WowIntro season={season?.name} />;

  return (
    <ViewsPage
      mark={logo}
      title="Mythic+ ladder tracker"
      subtitle={season?.name ? { label: 'Season', value: season.name } : undefined}
      copy={WOW_COPY}
      CreateDialog={CreateWowView}
      EmptyState={WowFirstLadder}
    />
  );
}
