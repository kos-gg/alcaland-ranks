import { Routes, Route, Navigate } from 'react-router-dom';
import { Spinner } from '@/shared/components/spinner.tsx';
import { Footer } from '@/shared/components/footer.tsx';
import { CharacterSearch } from '@/games/wow/retail/components/character-search/character-search.tsx';
import { ForeverCharacterSearch } from '@/games/wow/forever/components/character-search/forever-character-search.tsx';
import { WowLanding } from '@/games/wow/retail/components/landing/wow-landing.tsx';
import { LolLanding } from '@/games/lol/components/landing/lol-landing.tsx';
import { ForeverLanding } from '@/games/wow/forever/components/landing/forever-landing.tsx';
import { ForeverViewDetail } from '@/games/wow/forever/components/view-detail/forever-view-detail.tsx';
import { ClassicLanding } from '@/games/wow/classic/components/landing/classic-landing.tsx';
import { ClassicViewDetail } from '@/games/wow/classic/components/view-detail/classic-view-detail.tsx';
import { LolViewDetail } from '@/games/lol/components/view-detail/lol-view-detail.tsx';
import { WowViewDetail } from '@/games/wow/retail/components/view-detail/wow-view-detail.tsx';
import { LoginPage } from '@/features/auth/LoginPage.tsx';
import { RequestAccountPage } from '@/features/auth/RequestAccountPage.tsx';
import { CreateAccountPage } from '@/features/auth/CreateAccountPage.tsx';
import { RequestPasswordResetPage } from '@/features/auth/RequestPasswordResetPage.tsx';
import { ChoosePasswordPage } from '@/features/auth/ChoosePasswordPage.tsx';
import { AccountPage } from '@/features/account/AccountPage.tsx';
import { DEFAULT_GAME } from '@/shared/game/game.ts';
import { GameLayout } from '@/shared/game/game-layout.tsx';
import { CreatingView } from '@/features/views/components/views-page/creating-view.tsx';
import { useAppSelector } from '@/app/hooks.ts';
import { selectCreatingViews } from '@/app/creatingViewsSlice.ts';
import { LegacyViewRedirect } from './legacy-view-redirect.tsx';
import { Game, UncheckedEntity } from '@/features/views/api/view-types.ts';
import { CharacterRef, formatCharacterName } from '@/games/wow/forever/model/character.ts';
import { formatRiotId, RiotId } from '@/games/lol/model/riot-id.ts';
import './App.css';

const formatEntity: Record<Game, (entity: UncheckedEntity) => string> = {
  WOW: ({ name }) => name,
  WOW_CLASSIC: ({ name }) => name,
  WOW_FOREVER: (character) => formatCharacterName(character as CharacterRef),
  LOL: (riotId) => formatRiotId(riotId as RiotId),
};

export function App() {
  const creatingViews = useAppSelector(selectCreatingViews);

  return (
    <div className="app-layout">
      <Spinner />
      {creatingViews.map((view) => (
        <CreatingView
          key={view.operationId}
          view={view}
          formatEntity={formatEntity[view.simpleView.game]}
        />
      ))}
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to={`/${DEFAULT_GAME}`} replace />} />
          <Route
            path="/wow"
            element={<GameLayout key="wow" game="wow" search={<CharacterSearch />} />}
          >
            <Route index element={<WowLanding />} />
            <Route path=":viewId/:slug?" element={<WowViewDetail />} />
          </Route>
          <Route path="/lol" element={<GameLayout key="lol" game="lol" />}>
            <Route index element={<LolLanding />} />
            <Route path=":viewId/:slug?" element={<LolViewDetail />} />
          </Route>
          <Route
            path="/wow-forever"
            element={
              <GameLayout
                key="wow-forever"
                game="wow-forever"
                search={<ForeverCharacterSearch />}
              />
            }
          >
            <Route index element={<ForeverLanding />} />
            <Route path=":viewId/:slug?" element={<ForeverViewDetail />} />
          </Route>
          <Route path="/wow-classic" element={<GameLayout key="wow-classic" game="wow-classic" />}>
            <Route index element={<ClassicLanding />} />
            <Route path=":viewId/:slug?" element={<ClassicViewDetail />} />
          </Route>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<RequestAccountPage />} />
          <Route path="/signup/complete" element={<CreateAccountPage />} />
          <Route path="/password-reset" element={<RequestPasswordResetPage />} />
          <Route path="/password-reset/complete" element={<ChoosePasswordPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/:viewId" element={<LegacyViewRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
