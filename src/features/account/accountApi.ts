import { userRequest } from '@/shared/api/httpClient.ts';

export type Role = 'ADMIN' | 'USER' | 'SERVICE';

export interface Account {
  userName: string;
  roles: Role[];
  email: string | null;
}

export const accountKey = (username: string) => ['account', username] as const;

export const fetchAccount = (username: string): Promise<Account> =>
  userRequest<Account>('GET', `/credentials/${encodeURIComponent(username)}`);
