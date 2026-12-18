import logo from '@/games/lol/assets/logo.webp';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';
import { ViewsPage } from '@/features/views/components/views-page/views-page.tsx';
import { CreateLolView } from './create-lol-view.tsx';
import { LolIntro } from './lol-intro.tsx';
import { LolFirstLadder } from './lol-first-ladder.tsx';

const LOL_COPY = {
  members: 'Players',
};

export function LolLanding() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (!isAuthenticated) return <LolIntro />;

  return (
    <ViewsPage
      mark={logo}
      title="Ranked ladder tracker"
      copy={LOL_COPY}
      CreateDialog={CreateLolView}
      EmptyState={LolFirstLadder}
    />
  );
}
