import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/ApiError.ts';
import { EntityRef } from '@/games/wow/retail/api/wow-entity-api.ts';
import {
  completeRealm,
  displayName,
  formatUpdated,
  isFresh,
  isSearchable,
  parseSearch,
  toCharacterOptions,
  toSearchText,
  toSyncFailure,
} from './character-search.ts';

const NOW = Date.parse('2026-12-31T12:00:00.000Z');
const minutesAgo = (minutes: number) => new Date(NOW - minutes * 60_000).toISOString();

describe('isSearchable', () => {
  it('needs two letters, not counting spaces', () => {
    expect(isSearchable('t')).toBe(false);
    expect(isSearchable(' t ')).toBe(false);
    expect(isSearchable('th')).toBe(true);
  });
});

describe('displayName', () => {
  it('starts with a capital, accents included', () => {
    expect(displayName('thrall')).toBe('Thrall');
    expect(displayName('élune')).toBe('Élune');
  });
});

describe('isFresh', () => {
  it('lasts 15 minutes', () => {
    expect(isFresh(minutesAgo(14), NOW)).toBe(true);
    expect(isFresh(minutesAgo(15), NOW)).toBe(false);
  });
});

describe('formatUpdated', () => {
  it('says how long ago', () => {
    expect(formatUpdated(minutesAgo(20), NOW)).toBe('Updated 20 minutes ago');
  });

  it('is just now under a minute, and when the server is slightly ahead', () => {
    expect(formatUpdated(minutesAgo(0.5), NOW)).toBe('Updated just now');
    expect(formatUpdated(minutesAgo(-0.5), NOW)).toBe('Updated just now');
  });
});

describe('parseSearch', () => {
  it('ends the name at the first hyphen, as realms can have more', () => {
    expect(parseSearch(' Thrall ')).toEqual({ name: 'Thrall', realm: null });
    expect(parseSearch('thrall-')).toEqual({ name: 'thrall', realm: '' });
    expect(parseSearch('thrall-azjol-nerub')).toEqual({ name: 'thrall', realm: 'azjol-nerub' });
  });
});

describe('toCharacterOptions', () => {
  const thrall = { name: 'thrall', region: 'us', realm: 'zuljin' };
  const thrallia = { name: 'thrallia', region: 'eu', realm: 'zuljin' };
  const labels = (text: string, saved = [thrall, thrallia]) =>
    toCharacterOptions(saved, parseSearch(text)).map((o) => `${o.name} ${o.label}`);

  it('offers the saved characters until a realm is typed', () => {
    expect(labels('thr')).toEqual(["thrall Zul'jin (NA)", "thrallia Zul'jin (EU)"]);
  });

  it('puts the saved character first, once, then the realms that match', () => {
    expect(labels('Thrall-zul').slice(0, 2)).toEqual([
      "thrall Zul'jin (NA)",
      "Thrall Zul'jin (EU)",
    ]);
    expect(labels('Thrall-zuljin')).toHaveLength(2);
  });

  it('offers three realms at most, and none before the first letter', () => {
    expect(labels('jaina-', [])).toEqual([]);
    expect(labels('jaina-st', [])).toEqual([
      'jaina Staghelm (NA)',
      'jaina Steamwheedle Cartel (EU)',
      'jaina Steamwheedle Cartel (NA)',
    ]);
  });

  it('narrows by region, however far it is typed', () => {
    expect(labels('thrall-zuljin-e')).toEqual(["thrall Zul'jin (EU)"]);
    expect(labels('thrall-zuljin-eu')).toEqual(["thrall Zul'jin (EU)"]);
    expect(labels('thrall-azjol-nerub-na')).toEqual(['thrall Azjol-Nerub (NA)']);
  });

  it('takes us for the region shown as NA', () => {
    expect(labels('jaina-zuljin-us', [])).toEqual(["jaina Zul'jin (NA)"]);
  });

  it('gives the realm as the slug the backend takes', () => {
    expect(toCharacterOptions([], parseSearch('jaina-tarren'))[0]).toMatchObject({
      name: 'jaina',
      region: 'eu',
      realm: 'tarren-mill',
    });
  });

  it('shows the slug of a realm without a list', () => {
    expect(labels('thr', [{ ...thrall, region: 'kr', realm: 'unlisted' }])).toEqual([
      'thrall unlisted (KR)',
    ]);
  });
});

describe('toSearchText', () => {
  it('writes the whole character, and finds only that one again', () => {
    const jaina = { name: 'jaina', region: 'us', realm: 'zuljin' };
    const text = toSearchText(jaina);

    expect(text).toBe("Jaina-Zul'jin-NA");
    expect(toCharacterOptions([], parseSearch(text))).toMatchObject([
      { region: 'us', realm: 'zuljin', needsRegion: false },
    ]);
  });
});

describe('completeRealm', () => {
  const complete = (
    text: string,
    { saved = [] as EntityRef[], picked = 0, isPicked = false } = {},
  ) => {
    const search = parseSearch(text);
    return completeRealm(search.realm!, toCharacterOptions(saved, search)[picked], isPicked);
  };

  it('finishes the first realm that starts like that', () => {
    expect(complete('lilsanxei-s')).toBe('anguino');
    expect(complete('lilsanxei-San')).toBe('guino');
  });

  it('asks for the region only when the realm is in both', () => {
    expect(complete('lilsanxei-sanguino')).toBe('');
    expect(complete('lilsanxei-zulj')).toBe('in-');
    expect(complete('lilsanxei-zuljin')).toBe('-');
  });

  it('finishes the region', () => {
    expect(complete('lilsanxei-zuljin-')).toBe('eu');
    expect(complete('lilsanxei-zuljin-e')).toBe('u');
    expect(complete('lilsanxei-zuljin-n')).toBe('a');
    expect(complete('lilsanxei-zuljin-eu')).toBe('');
  });

  it('takes the realm with or without its punctuation and spaces', () => {
    expect(complete("lilsanxei-zul'")).toBe('jin-');
    expect(complete('lilsanxei-tarren ')).toBe('mill');
    expect(complete('lilsanxei-azjol')).toBe('-nerub-');
    expect(complete('lilsanxei-azjol-')).toBe('nerub-');
  });

  it('keeps the region of a realm picked from the list', () => {
    expect(complete('lilsanxei-zulj', { picked: 1, isPicked: true })).toBe('in-na');
  });

  it('knows the region of a saved character', () => {
    const saved = [{ name: 'kvarto', region: 'eu', realm: 'zuljin' }];
    expect(complete('kvarto-zulj', { saved })).toBe('in');
  });

  it('has nothing to finish when the realm only contains the text', () => {
    expect(complete('lilsanxei-guino')).toBe('');
  });
});

describe('toSyncFailure', () => {
  it.each([
    [404, 'NOT_FOUND', 'Character not found. Check the name, realm and region.', false],
    [404, 'ENTITY_WITHOUT_DATA', 'The character exists, but Raider.IO has no data for it.', false],
    [
      409,
      'ENTITY_ALREADY_SYNCING',
      'Someone is already updating this character. Try again in a few seconds.',
      true,
    ],
    [503, 'TOO_MANY_ENTITY_SYNCS', 'Too many updates right now. Try again in a moment.', true],
    [503, 'THIRD_PARTY_UNAVAILABLE', "Couldn't update the character. Try again later.", true],
    [429, 'TOO_MANY_REQUESTS', 'Too many requests. Wait a minute.', true],
    [500, 'ANYTHING_ELSE', 'Something went wrong. Try again.', true],
  ])('%i %s', (status, code, message, canRetry) => {
    expect(toSyncFailure(new ApiError(status, '', code))).toEqual({ message, canRetry });
  });

  it('is unknown without a connection', () => {
    expect(toSyncFailure(new TypeError('Failed to fetch')).message).toBe(
      'Something went wrong. Try again.',
    );
  });
});
