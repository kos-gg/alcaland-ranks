import {
  COMMON_PASSWORD_REJECTION,
  codeOf,
  failureText,
  PasswordRejection,
  passwordRejection,
} from './account-errors.ts';

export type RequestRejection = { kind: 'email' | 'failure'; text: string };

export type CreationRejection =
  | { kind: 'link' }
  | { kind: 'email-registered' }
  | { kind: 'username'; text: string; breaksRules: boolean }
  | PasswordRejection
  | { kind: 'failure'; text: string };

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
      return passwordRejection(password);
    case 'COMMON_PASSWORD':
      return COMMON_PASSWORD_REJECTION;
    default:
      return { kind: 'failure', text: failureText(err) };
  }
};
