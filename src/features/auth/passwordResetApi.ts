import { serviceRequestVoid } from '@/shared/api/httpClient.ts';

export const requestPasswordReset = (email: string): Promise<void> =>
  serviceRequestVoid('POST', '/credentials/password-reset', { email });

export const resetPassword = (token: string, password: string): Promise<void> =>
  serviceRequestVoid('POST', '/credentials/password-reset/completion', { token, password });
