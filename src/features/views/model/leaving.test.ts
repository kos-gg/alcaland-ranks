import { describe, expect, it } from 'vitest';
import { whenLeaving } from './leaving.ts';

describe('whenLeaving', () => {
  it('leaves a ladder others own too', () => {
    expect(whenLeaving(['ana', 'bea'], 'ana')).toBe('leave');
  });

  it('asks the last owner first, since it deletes the ladder', () => {
    expect(whenLeaving(['ana'], 'ana')).toBe('last-owner');
  });

  it('stops someone no longer among the owners, as an admin would delete the ladder', () => {
    expect(whenLeaving(['bea'], 'ana')).toBe('not-an-owner');
    expect(whenLeaving([], 'ana')).toBe('not-an-owner');
  });

  it('stops whoever is not signed in', () => {
    expect(whenLeaving(['ana'], null)).toBe('not-an-owner');
  });
});
