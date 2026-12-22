import { serviceGet, serviceRequest } from '@/shared/api/httpClient.ts';
import { poll } from '@/shared/utils/poll.ts';

export interface TaskStatusDetails {
  status: 'PENDING' | 'SUCCESSFUL' | 'ERROR';
  retryAfter: string | null;
}

export interface TaskResponse {
  id: string;
  type: string;
  taskStatus: TaskStatusDetails;
  inserted: string;
}

const POLL_INTERVAL_MS = 5000;

export async function createSyncTask(viewId: string): Promise<{ id: string }> {
  return serviceRequest<{ id: string }>('POST', '/tasks', {
    type: 'CACHE_GAME_VIEW_DATA_TASK',
    arguments: { viewId },
  });
}

export async function getTask(taskId: string, signal?: AbortSignal): Promise<TaskResponse> {
  return serviceGet<TaskResponse>(`/tasks/${taskId}`, signal);
}

/** The task once it ends, or null when it is still running after `limitMs`. */
export const pollSyncTask = (
  taskId: string,
  limitMs: number,
  signal?: AbortSignal,
): Promise<TaskResponse | null> =>
  poll(
    (sig) => getTask(taskId, sig),
    (task) => task.taskStatus.status !== 'PENDING',
    POLL_INTERVAL_MS,
    Math.ceil(limitMs / POLL_INTERVAL_MS),
    signal,
  );
