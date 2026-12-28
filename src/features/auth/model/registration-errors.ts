import { ApiError } from '@/shared/api/ApiError.ts';
import { meetsPasswordRules } from './password-rules.ts';

export type RequestRejection = { kind: 'email' | 'failure'; text: string };

export type CreationRejection =
  | { kind: 'link' }
  | { kind: 'email-registered' }
  | { kind: 'username' | 'password'; text: string; breaksRules: boolean }
  | { kind: 'failure'; text: string };

const failureText = (err: unknown): string =>
  err instanceof ApiError && err.statusCode === 429
    ? 'Too many attempts. Wait a minute and try again.'
    : 'Unable to connect to the server. Try again later.';

const codeOf = (err: unknown): string | undefined =>
  err instanceof ApiError ? err.code : undefined;

export const requestRejection = (err: unknown): RequestRejection => {
  switch (codeOf(err)) {
    case 'INVALID_EMAIL':
      return { kind: 'email', text: 'Enter a valid email, like name@example.com.' };
    case 'TOO_MANY_REGISTRATIONS':
      return {
        kind: 'failure',
        text: "We aren't taking new requests right now. Try again another day.",
      };
    default:
      return { kind: 'failure', text: failureText(err) };
  }
};

export const creationRejection = (err: unknown, password: string): CreationRejection => {
  switch (codeOf(err)) {
    case 'REGISTRATION_LINK_NOT_VALID':
      return { kind: 'link' };
    case 'EMAIL_ALREADY_REGISTERED':
      return { kind: 'email-registered' };
    case 'USER_ALREADY_EXISTS':
      return {
        kind: 'username',
        text: 'That username is taken. Choose another.',
        breaksRules: false,
      };
    case 'INVALID_USER_NAME':
      return {
        kind: 'username',
        text: "That username doesn't follow the rules.",
        breaksRules: true,
      };
    case 'INVALID_PASSWORD':
      return meetsPasswordRules(password)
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
    default:
      return { kind: 'failure', text: failureText(err) };
  }
};
