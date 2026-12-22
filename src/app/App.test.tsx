import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store.ts';
import App from './App';

vi.mock('@/games/wow/retail/components/landing/wow-landing.tsx', () => ({
  WowLanding: () => <div data-testid="wow-landing" />,
}));

vi.mock('@/games/lol/components/landing/lol-landing.tsx', () => ({
  LolLanding: () => <div data-testid="lol-landing" />,
}));

vi.mock('@/games/wow/forever/components/landing/forever-landing.tsx', () => ({
  ForeverLanding: () => <div data-testid="forever-landing" />,
}));

vi.mock('@/games/wow/classic/components/landing/classic-landing.tsx', () => ({
  ClassicLanding: () => <div data-testid="classic-landing" />,
}));

vi.mock('@/games/wow/retail/components/view-detail/wow-view-detail.tsx', () => ({
  WowViewDetail: () => <div data-testid="view-detail">{useLocation().pathname}</div>,
}));

vi.mock('@/features/auth/LoginPage.tsx', () => ({
  LoginPage: () => <div data-testid="login-page" />,
}));

vi.mock('@/shared/components/spinner.tsx', () => ({ Spinner: () => null }));
vi.mock('@/shared/components/footer.tsx', () => ({ Footer: () => null }));
vi.mock('@/shared/components/app-bar.tsx', () => ({ AppBar: () => null }));

const VIEW_ID = 'aB3xK9pQ';

const renderAt = (path: string) =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>,
  );

describe('App routing', () => {
  it('redirects unknown paths to the WoW landing', () => {
    renderAt('/unknown/deep/path');
    expect(screen.getByTestId('wow-landing')).toBeInTheDocument();
  });

  it('serves the League of Legends landing under /lol', () => {
    renderAt('/lol');
    expect(screen.getByTestId('lol-landing')).toBeInTheDocument();
  });

  it('serves the WoW Forever landing under /wow-forever', () => {
    renderAt('/wow-forever');
    expect(screen.getByTestId('forever-landing')).toBeInTheDocument();
  });

  it('serves the WoW Classic landing under /wow-classic', () => {
    renderAt('/wow-classic');
    expect(screen.getByTestId('classic-landing')).toBeInTheDocument();
  });

  it('opens a ladder under its game path', () => {
    renderAt(`/wow/${VIEW_ID}`);
    expect(screen.getByTestId('view-detail')).toHaveTextContent(`/wow/${VIEW_ID}`);
  });

  it('redirects a pre-multi-game ladder link to its WoW path', () => {
    renderAt(`/${VIEW_ID}`);
    expect(screen.getByTestId('view-detail')).toHaveTextContent(`/wow/${VIEW_ID}`);
  });

  it('sends a top-level path that is not a ladder id to the WoW landing', () => {
    renderAt('/lool');
    expect(screen.getByTestId('wow-landing')).toBeInTheDocument();
  });

  it('keeps /login reachable', () => {
    renderAt('/login');
    expect(screen.getByTestId('login-page')).toBeInTheDocument();
  });
});
