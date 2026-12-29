import { describe, expect, it } from 'vitest';
import { anotherLinkText, secondsUntilAnotherLink } from './another-link.ts';

const REQUESTED_AT = Date.parse('2026-12-29T18:00:00Z');

describe('secondsUntilAnotherLink', () => {
  it('waits 15 minutes from the request', () => {
    expect(secondsUntilAnotherLink(REQUESTED_AT, REQUESTED_AT)).toBe(900);
    expect(secondsUntilAnotherLink(REQUESTED_AT, Date.parse('2026-12-29T18:14:59Z'))).toBe(1);
  });

  it('does not end the wait before its last second is over', () => {
    expect(secondsUntilAnotherLink(REQUESTED_AT, Date.parse('2026-12-29T18:14:59.999Z'))).toBe(1);
  });

  it('is over after 15 minutes, however long ago', () => {
    expect(secondsUntilAnotherLink(REQUESTED_AT, Date.parse('2026-12-29T18:15:00Z'))).toBe(0);
    expect(secondsUntilAnotherLink(REQUESTED_AT, Date.parse('2026-12-29T20:00:00Z'))).toBe(0);
  });
});

describe('anotherLinkText', () => {
  it('counts down in minutes and seconds', () => {
    expect(anotherLinkText(900)).toBe('Get another link in 15:00');
    expect(anotherLinkText(65)).toBe('Get another link in 1:05');
    expect(anotherLinkText(9)).toBe('Get another link in 0:09');
  });

  it('offers the link once the wait is over', () => {
    expect(anotherLinkText(0)).toBe('Get another link');
  });
});
