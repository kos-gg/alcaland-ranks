import { describe, it, expect, vi, beforeEach } from 'vitest';
import { toGuildLadder, verifyCharacter, verifyGuild } from './classic-entity-api.ts';

const mockServiceRequest = vi.fn();

vi.mock('@/shared/api/httpClient.ts', () => ({
  serviceRequest: (...args: unknown[]) => mockServiceRequest(...args),
}));

const YOLO = { name: 'Yolo', realm: 'stitches', region: 'eu' };
// The backend answers with the name it stored, in lower case.
const STORED = { name: 'yolo', realm: 'stitches', region: 'eu' };

describe('verifyCharacter', () => {
  beforeEach(() => vi.clearAllMocks());

  it('asks for the character in the mode of the ladder', async () => {
    mockServiceRequest.mockResolvedValue({ exist: [STORED], nonExisting: [], unchecked: [] });

    expect(await verifyCharacter(YOLO, 'ERA_HARDCORE')).toBe('valid');
    expect(mockServiceRequest).toHaveBeenCalledWith('POST', '/entities/exists', {
      entities: [
        { type: 'wow', name: 'Yolo', realm: 'stitches', region: 'eu', mode: 'ERA_HARDCORE' },
      ],
      game: 'WOW_CLASSIC',
    });
  });

  it('is invalid when Blizzard does not know the character', async () => {
    mockServiceRequest.mockResolvedValue({ exist: [], nonExisting: [STORED], unchecked: [] });
    expect(await verifyCharacter(YOLO, 'ERA')).toBe('invalid');
  });

  it('is unverified when Blizzard could not be asked', async () => {
    mockServiceRequest.mockResolvedValue({ exist: [], nonExisting: [], unchecked: [STORED] });
    expect(await verifyCharacter(YOLO, 'ERA')).toBe('unverified');
  });

  it('is unverified when the request fails', async () => {
    mockServiceRequest.mockRejectedValue(new Error('network'));
    expect(await verifyCharacter(YOLO, 'ERA')).toBe('unverified');
  });
});

describe('verifyGuild', () => {
  const OLYMPUS = { name: ' Olympus ', realm: 'stitches', region: 'eu' };
  const STORED_GUILD = { name: 'olympus', realm: 'stitches', region: 'eu', blizzardId: 7 };

  beforeEach(() => vi.clearAllMocks());

  it('asks for the guild in the mode of the ladder', async () => {
    mockServiceRequest.mockResolvedValue({ group: STORED_GUILD, viewId: null });

    expect(await verifyGuild(OLYMPUS, 'ERA_HARDCORE')).toEqual({ result: 'valid', viewId: null });
    expect(mockServiceRequest).toHaveBeenCalledWith('POST', '/entities/groups/exists', {
      game: 'WOW_CLASSIC',
      name: 'Olympus',
      region: 'eu',
      realm: 'stitches',
      mode: 'ERA_HARDCORE',
    });
  });

  it('is invalid when Blizzard does not know the guild', async () => {
    mockServiceRequest.mockResolvedValue({ group: null, viewId: null });
    expect(await verifyGuild(OLYMPUS, 'ERA')).toEqual({ result: 'invalid', viewId: null });
  });

  // Also what a backend that can't check Classic guilds yet comes to: it answers 400.
  it('is unverified when the request fails', async () => {
    mockServiceRequest.mockRejectedValue(new Error('400'));
    expect(await verifyGuild(OLYMPUS, 'ERA')).toEqual({ result: 'unverified', viewId: null });
  });
});

describe('toGuildLadder', () => {
  it('asks for a WoW Classic guild in its mode', () => {
    const group = {
      type: 'wow',
      name: 'olympus',
      realm: 'nightslayer',
      region: 'us',
      mode: 'ERA_HARDCORE',
      blizzardId: 7,
    } as const;

    expect(toGuildLadder(group, 'Olympus')).toEqual({
      name: 'Olympus',
      entities: [
        {
          type: 'wow',
          name: 'olympus',
          realm: 'nightslayer',
          region: 'us',
          mode: 'ERA_HARDCORE',
        },
      ],
      game: 'WOW_CLASSIC',
      extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: true },
    });
  });
});
