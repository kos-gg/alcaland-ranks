import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pollSyncTask } from './taskApi.ts';

const mockServiceGet = vi.fn();

vi.mock('@/shared/api/httpClient.ts', () => ({
  serviceGet: (...args: unknown[]) => mockServiceGet(...args),
  serviceRequest: vi.fn(),
}));

const task = (status: string) => ({ id: 'task-1', taskStatus: { status, retryAfter: null } });

describe('pollSyncTask', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockServiceGet.mockReset();
  });

  afterEach(() => vi.useRealTimers());

  it('asks every five seconds, through a connection cut, until the task ends', async () => {
    mockServiceGet
      .mockResolvedValueOnce(task('PENDING'))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValue(task('SUCCESSFUL'));

    const synced = pollSyncTask('task-1', 30_000);
    await vi.advanceTimersByTimeAsync(10_000);

    expect(await synced).toEqual(task('SUCCESSFUL'));
    expect(mockServiceGet).toHaveBeenCalledTimes(3);
  });

  it('answers nothing when the task is still running after the wait', async () => {
    mockServiceGet.mockResolvedValue(task('PENDING'));

    const synced = pollSyncTask('task-1', 30_000);
    await vi.advanceTimersByTimeAsync(30_000);

    expect(await synced).toBeNull();
  });
});
