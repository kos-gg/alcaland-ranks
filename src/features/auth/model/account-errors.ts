import { ApiError } from '@/shared/api/ApiError.ts';
import { meetsPasswordRules } from './password-rules.ts';

export type PasswordRejection = { kind: 'password'; text: string; breaksRules: boolean };

export const COMMON_PASSWORD_REJECTION: PasswordRejection = {
  kind: 'password',
  text: 'That password is too common. Choose another.',
  breaksRules: false,
};

export const failureText = (err: unknown): string =>
  err instanceof ApiError && err.statusCode === 429
    ? 'Too many attempts. Wait a minute and try again.'
    : 'Unable to connect to the server. Try again later.';

export const codeOf = (err: unknown): string | undefined =>
  err instanceof ApiError ? err.code : undefined;

export const passwordRejection = (password: string): PasswordRejection =>
  meetsPasswordRules(password)
    ? {
        kind: 'password',
        text: 'That password is too long. Use a shorter one.',
        breaksRules: false,
      }
    : {
        kind: 'password',
        text: "That password doesn't follow the rules.",
        breaksRules: true,
      };
