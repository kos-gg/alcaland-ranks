import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect } from 'vitest';
import authReducer from '@/app/authSlice.ts';
import { GameLayout } from './game-layout.tsx';

const renderAt = (path: string) =>
  render(
    <Provider store={configureStore({ reducer: { auth: authReducer } })}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/wow-forever" element={<GameLayout game="wow-forever" />}>
            <Route index element={null} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  );

describe('GameLayout', () => {
  it('marks <html> with the active game so its theme applies', () => {
    renderAt('/wow-forever');
    expect(document.documentElement.dataset.game).toBe('wow-forever');
  });

  it('clears the mark on unmount, so pages outside a game get the default theme', () => {
    const { unmount } = renderAt('/wow-forever');
    unmount();
    expect(document.documentElement.dataset.game).toBeUndefined();
  });
});
