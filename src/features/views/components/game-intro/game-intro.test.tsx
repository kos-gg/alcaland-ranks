import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { GameIntro } from './game-intro.tsx';

function LoginPage() {
  const { state } = useLocation();
  return <p>Signing in, then back to {(state as { from: string }).from}</p>;
}

const renderIntro = () =>
  render(
    <MemoryRouter initialEntries={['/wow-forever']}>
      <Routes>
        <Route
          path="/wow-forever"
          element={
            <GameIntro
              logo=""
              logoAlt="World of Warcraft: Forever"
              title="Follow your group's adventure"
              text="Add your friends or your whole guild."
              note="Free."
              from="/wow-forever"
              example={null}
              steps={[]}
            />
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<p>Requesting an account</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe('GameIntro', () => {
  it('says creating a ladder takes an account, and opening one from its link does not', () => {
    renderIntro();

    expect(
      screen.getByText(
        /Creating a ladder takes an account. Anyone can open one from its link, no account needed./,
      ),
    ).toBeInTheDocument();
  });

  it('sends the visitor to sign in, and back to the game afterwards', async () => {
    renderIntro();

    await userEvent.click(screen.getByRole('link', { name: 'Sign in to create a ladder' }));

    expect(screen.getByText('Signing in, then back to /wow-forever')).toBeInTheDocument();
  });

  it('lets a visitor without an account request one', async () => {
    renderIntro();

    await userEvent.click(screen.getByRole('link', { name: 'Request an account' }));

    expect(screen.getByText('Requesting an account')).toBeInTheDocument();
  });
});
