import {
  COMMON_PASSWORD_REJECTION,
  codeOf,
  failureText,
  PasswordRejection,
  passwordRejection,
} from '@/features/auth/model/account-errors.ts';

export type ChangeRejection =
  | { kind: 'current-password'; text: string }
  | PasswordRejection
  | { kind: 'failure'; text: string };

export const changeRejection = (err: unknown, newPassword: string): ChangeRejection => {
  switch (codeOf(err)) {
    case 'WRONG_PASSWORD':
      return { kind: 'current-password', text: "That isn't your current password." };
    case 'INVALID_PASSWORD':
      return passwordRejection(newPassword);
    case 'COMMON_PASSWORD':
      return COMMON_PASSWORD_REJECTION;
    default:
      return { kind: 'failure', text: failureText(err) };
  }
};
