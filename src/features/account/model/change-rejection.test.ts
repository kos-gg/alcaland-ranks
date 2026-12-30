import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/ApiError.ts';
import { changeRejection } from './change-rejection.ts';

describe('changeRejection', () => {
  it('points to the current password when it is wrong', () => {
    const err = new ApiError(400, '', 'WRONG_PASSWORD');
    expect(changeRejection(err, 'horse123')).toEqual({
      kind: 'current-password',
      text: "That isn't your current password.",
    });
  });

  it('points a weak new password to its rules', () => {
    const err = new ApiError(400, '', 'INVALID_PASSWORD');
    expect(changeRejection(err, 'password')).toEqual({
      kind: 'password',
      text: "That password doesn't follow the rules.",
      breaksRules: true,
    });
  });

  it('asks for another when it is a common new password, without blaming the rules', () => {
    const err = new ApiError(400, '', 'COMMON_PASSWORD');
    expect(changeRejection(err, 'password123')).toEqual({
      kind: 'password',
      text: 'That password is too common. Choose another.',
      breaksRules: false,
    });
  });

  it('asks to wait after too many attempts', () => {
    expect(changeRejection(new ApiError(429, '', 'TOO_MANY_REQUESTS'), 'horse123')).toEqual({
      kind: 'failure',
      text: 'Too many attempts. Wait a minute and try again.',
    });
  });
});
