import logo from '@/games/wow/classic/assets/logo.webp';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';
import { ViewsPage } from '@/features/views/components/views-page/views-page.tsx';
import { ClassicIntro } from './classic-intro.tsx';
import { CreateClassicView } from './create-classic-view.tsx';
import { ClassicFirstLadder } from './classic-first-ladder.tsx';
import { ModeTag } from './mode-tag.tsx';

const CLASSIC_COPY = {
  members: 'Characters',
};

export function ClassicLanding() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (!isAuthenticated) return <ClassicIntro />;

  return (
    <ViewsPage
      mark={logo}
      title="Classic ladder tracker"
      copy={CLASSIC_COPY}
      CreateDialog={CreateClassicView}
      EmptyState={ClassicFirstLadder}
      tagOf={(view) => <ModeTag view={view} />}
    />
  );
}
