import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GameContext } from '@/shared/game/game.ts';
import { viewKeys } from '@/features/views/api/viewQueries.ts';
import { AccountMenu } from './account-menu.tsx';

vi.mock('@/features/auth/authApi.ts', () => ({
  logout: vi.fn().mockResolvedValue(undefined),
}));

describe('AccountMenu', () => {
  it("signing out forgets the user's ladders, own and followed", async () => {
    const queryClient = new QueryClient();
    const removeQueries = vi.spyOn(queryClient, 'removeQueries');
    render(
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <GameContext.Provider value="wow">
            <AccountMenu username="eric" />
          </GameContext.Provider>
        </QueryClientProvider>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Account: eric' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Sign out' }));

    expect(removeQueries).toHaveBeenCalledWith({ queryKey: viewKeys.ownList() });
    expect(removeQueries).toHaveBeenCalledWith({ queryKey: viewKeys.followed() });
  });
});
