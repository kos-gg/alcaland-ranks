import { ApiError } from '@/shared/api/ApiError.ts';

async function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

export async function poll<T>(
  fetchFn: (signal?: AbortSignal) => Promise<T>,
  isDone: (result: T) => boolean,
  intervalMs: number,
  maxAttempts: number,
  signal?: AbortSignal,
): Promise<T | null> {
  for (let i = 0; i < maxAttempts; i++) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    try {
      const result = await fetchFn(signal);
      if (isDone(result)) return result;
    } catch (err) {
      const isRefused = err instanceof ApiError && err.statusCode < 500;
      if (signal?.aborted || isRefused) throw err;
    }
    await sleep(intervalMs, signal);
  }
  return null;
}
