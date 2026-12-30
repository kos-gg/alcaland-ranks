import { describe, expect, it } from 'vitest';
import { meetsPasswordRules, passwordRules } from './password-rules.ts';

describe('meetsPasswordRules', () => {
  it('accepts 8 characters with a number and a lowercase letter', () => {
    expect(meetsPasswordRules('horse123')).toBe(true);
  });

  it('accepts 15 characters of any kind', () => {
    expect(meetsPasswordRules('ÑÑÑÑÑÑÑÑÑÑÑÑÑÑÑ')).toBe(true);
  });

  it.each(['horse12', 'horsehorse', 'HORSE1234'])('rejects %s', (password) => {
    expect(meetsPasswordRules(password)).toBe(false);
  });
});

describe('passwordRules', () => {
  it('says which rules a password meets so far', () => {
    expect(passwordRules('password')).toEqual({
      isLong: false,
      hasEight: true,
      hasNumber: false,
      hasLowercase: true,
    });
  });
});
