import { act, render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { Spinner } from './spinner.tsx';

const never = () => new Promise(() => {});

function Page({ isBackground }: Readonly<{ isBackground: boolean }>) {
  useQuery({ queryKey: ['data'], queryFn: never, meta: { isBackground } });
  return <Spinner />;
}

const renderPage = async (isBackground: boolean) => {
  const page = render(
    <QueryClientProvider client={new QueryClient()}>
      <Page isBackground={isBackground} />
    </QueryClientProvider>,
  );
  // React Query tells the spinner a moment after the request starts.
  await act(() => new Promise((resolve) => setTimeout(resolve, 10)));
  return page;
};

describe('Spinner', () => {
  it('covers the page while its data loads', async () => {
    const { container } = await renderPage(false);
    expect(container.querySelector('.spinner-overlay')).toBeInTheDocument();
  });

  it('leaves the page alone while something in the background loads', async () => {
    const { container } = await renderPage(true);
    expect(container.querySelector('.spinner-overlay')).not.toBeInTheDocument();
  });
});
