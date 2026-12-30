import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/ApiError.ts';
import { resetRejection } from './reset-errors.ts';

describe('resetRejection', () => {
  it('tells a link that no longer works', () => {
    const err = new ApiError(404, '', 'PASSWORD_RESET_LINK_NOT_VALID');
    expect(resetRejection(err, 'horse123')).toEqual({ kind: 'link' });
  });

  it('points a weak password to its rules', () => {
    const err = new ApiError(400, '', 'INVALID_PASSWORD');
    expect(resetRejection(err, 'password')).toEqual({
      kind: 'password',
      text: "That password doesn't follow the rules.",
      breaksRules: true,
    });
  });

  it('says a rejected password that meets the rules is too long', () => {
    const err = new ApiError(400, '', 'INVALID_PASSWORD');
    expect(resetRejection(err, 'horse123'.repeat(10))).toEqual({
      kind: 'password',
      text: 'That password is too long. Use a shorter one.',
      breaksRules: false,
    });
  });

  it('asks for another when it is a common password, without blaming the rules', () => {
    const err = new ApiError(400, '', 'COMMON_PASSWORD');
    expect(resetRejection(err, 'password123')).toEqual({
      kind: 'password',
      text: 'That password is too common. Choose another.',
      breaksRules: false,
    });
  });

  it('asks to wait after too many attempts', () => {
    expect(resetRejection(new ApiError(429, '', 'TOO_MANY_REQUESTS'), 'horse123')).toEqual({
      kind: 'failure',
      text: 'Too many attempts. Wait a minute and try again.',
    });
  });

  it('takes anything else as the server being out of reach', () => {
    expect(resetRejection(new TypeError('Failed to fetch'), 'horse123')).toEqual({
      kind: 'failure',
      text: 'Unable to connect to the server. Try again later.',
    });
  });
});
