import {
  COMMON_PASSWORD_REJECTION,
  codeOf,
  failureText,
  PasswordRejection,
  passwordRejection,
} from './account-errors.ts';

export type ResetRejection =
  | { kind: 'link' }
  | PasswordRejection
  | { kind: 'failure'; text: string };

export const resetRejection = (err: unknown, password: string): ResetRejection => {
  switch (codeOf(err)) {
    case 'PASSWORD_RESET_LINK_NOT_VALID':
      return { kind: 'link' };
    case 'INVALID_PASSWORD':
      return passwordRejection(password);
    case 'COMMON_PASSWORD':
      return COMMON_PASSWORD_REJECTION;
    default:
      return { kind: 'failure', text: failureText(err) };
  }
};
