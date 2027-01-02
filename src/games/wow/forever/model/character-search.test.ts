import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/ApiError.ts';
import {
  completeRegion,
  formatItemLevel,
  nextRegion,
  parseSearch,
  toCharacterOptions,
  toSearchText,
  toSyncFailure,
} from './character-search.ts';

describe('parseSearch', () => {
  const none = { typedRegion: '', region: null };

  it('ends the name at the first space', () => {
    expect(parseSearch('sanxei')).toEqual({ name: 'sanxei', surname: null, ...none });
    expect(parseSearch('sanxei ')).toEqual({ name: 'sanxei', surname: '', ...none });
    expect(parseSearch('sanxei ta')).toEqual({ name: 'sanxei', surname: 'ta', ...none });
  });

  it('ignores extra spaces at the ends and between the words', () => {
    expect(parseSearch('  sanxei   tarde  ')).toMatchObject({ name: 'sanxei', surname: 'tarde' });
  });

  it.each([
    ['sanxei tarde-eu', 'eu'],
    ['sanxei tarde eu', 'eu'],
    ['sanxei-tarde-eu', 'eu'],
    ['sanxei tarde-NA ', 'us'],
    ['sanxei tarde us', 'us'],
    ['sanxei tarde n', null],
  ])('takes a region after the surname: %s', (text, region) => {
    expect(parseSearch(text)).toMatchObject({ surname: 'tarde', region });
  });

  it('takes a second word that looks like a region for the surname', () => {
    expect(parseSearch('sanxei na')).toMatchObject({ surname: 'na', region: null });
  });
});

describe('nextRegion', () => {
  it.each([
    ['sanxei tarde', 'eu'],
    ['sanxei tarde n', 'us'],
    ['sanxei tarde eu', 'us'],
    ['sanxei tarde na', 'kr'],
    ['sanxei tarde kr', 'tw'],
    ['sanxei tarde tw', 'eu'],
  ])('%s goes on to %s', (text, region) => {
    expect(nextRegion(parseSearch(text))).toBe(region);
  });
});

describe('completeRegion', () => {
  it.each([
    ['sanxei', ''],
    ['sanxei ', ''],
    ['sanxei tarde', '-EU'],
    ['sanxei tarde ', 'EU'],
    ['sanxei tarde-', 'EU'],
    ['sanxei tarde-n', 'A'],
    ['sanxei tarde-na', ''],
  ])('"%s" is finished by "%s"', (text, rest) => {
    expect(completeRegion(text)).toBe(rest);
  });
});

describe('toCharacterOptions', () => {
  const sanxei = { name: 'sanxei', surname: 'tarde', region: 'eu' };
  const options = (text: string, saved = [sanxei]) =>
    toCharacterOptions(saved, parseSearch(text)).map(
      (o) => `${o.isSaved ? '' : 'Look up '}${toSearchText(o)}`,
    );

  it('offers only the saved characters until a surname is typed', () => {
    expect(options('san')).toEqual(['Sanxei Tarde-EU']);
    expect(options('sanxei ')).toEqual(['Sanxei Tarde-EU']);
  });

  it('offers the typed character in every region, after the saved ones', () => {
    expect(options('sanxei ta')).toEqual([
      'Sanxei Tarde-EU',
      'Look up Sanxei Ta-EU',
      'Look up Sanxei Ta-NA',
      'Look up Sanxei Ta-KR',
      'Look up Sanxei Ta-TW',
    ]);
  });

  it('leaves out the regions where the character is already saved', () => {
    expect(options('Sanxei tarde na')).toEqual([
      'Sanxei Tarde-EU',
      'Look up Sanxei Tarde-NA',
      'Look up Sanxei Tarde-KR',
      'Look up Sanxei Tarde-TW',
    ]);
  });
});

describe('formatItemLevel', () => {
  it('is a dash when it is not known', () => {
    expect(formatItemLevel(18)).toBe('18');
    expect(formatItemLevel(0)).toBe('–');
  });
});

describe('toSyncFailure', () => {
  it.each([
    ['NOT_FOUND', 'Character not found. Check the name, surname and region.', false],
    [
      'ENTITY_WITHOUT_DATA',
      'Blizzard no longer has this character. It may have been renamed or deleted.',
      false,
    ],
    ['THIRD_PARTY_UNAVAILABLE', "Couldn't update the character. Try again later.", true],
  ])('%s', (code, message, canRetry) => {
    expect(toSyncFailure(new ApiError(404, '', code))).toEqual({ message, canRetry });
  });
});
