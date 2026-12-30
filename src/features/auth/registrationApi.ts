import { serviceRequestVoid } from '@/shared/api/httpClient.ts';

export const requestAccount = (email: string): Promise<void> =>
  serviceRequestVoid('POST', '/registrations', { email });

export const createAccount = (token: string, userName: string, password: string): Promise<void> =>
  serviceRequestVoid('POST', '/registrations/completion', { token, userName, password });
