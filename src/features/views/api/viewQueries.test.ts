import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/api/ApiError.ts';
import { pollOperation } from './viewQueries.ts';

const mockServiceGet = vi.fn();

vi.mock('@/shared/api/httpClient.ts', () => ({
  serviceGet: (...args: unknown[]) => mockServiceGet(...args),
  userRequest: vi.fn(),
  userRequestVoid: vi.fn(),
}));

describe('pollOperation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockServiceGet.mockReset();
  });

  afterEach(() => vi.useRealTimers());

  it('keeps asking through a connection cut and a server error', async () => {
    mockServiceGet
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockRejectedValueOnce(new ApiError(503))
      .mockResolvedValue({ id: 'op-1', status: 'COMPLETED' });

    const operation = pollOperation('op-1');
    await vi.advanceTimersByTimeAsync(4000);

    expect(await operation).toEqual({ id: 'op-1', status: 'COMPLETED' });
  });

  it('gives up as timed out when no answer ever comes', async () => {
    mockServiceGet.mockRejectedValue(new TypeError('Failed to fetch'));

    const operation = pollOperation('op-1', { maxAttempts: 3 });
    await vi.advanceTimersByTimeAsync(6000);

    expect(await operation).toMatchObject({ timedOut: true });
    expect(mockServiceGet).toHaveBeenCalledTimes(3);
  });

  it('stops at once when the backend refuses to answer', async () => {
    mockServiceGet.mockRejectedValue(new ApiError(404));

    await expect(pollOperation('op-1')).rejects.toThrow(ApiError);
    expect(mockServiceGet).toHaveBeenCalledTimes(1);
  });

  it('stops when it is aborted during a request', async () => {
    const controller = new AbortController();
    mockServiceGet.mockImplementation(() => {
      controller.abort();
      return Promise.reject(new DOMException('Aborted', 'AbortError'));
    });

    await expect(pollOperation('op-1', { signal: controller.signal })).rejects.toThrow('Aborted');
    expect(mockServiceGet).toHaveBeenCalledTimes(1);
  });
});
