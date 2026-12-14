import { describe, it, expect } from 'vitest';
import { toGuildLadder } from './viewApi.ts';

describe('toGuildLadder', () => {
  it('asks for a WoW Retail guild by name, realm and region', () => {
    const group = {
      type: 'wow',
      name: 'method',
      realm: 'twisting-nether',
      region: 'eu',
      blizzardId: 999,
    } as const;

    expect(toGuildLadder(group, 'Method')).toEqual({
      name: 'Method',
      entities: [{ type: 'wow', name: 'method', realm: 'twisting-nether', region: 'eu' }],
      game: 'WOW',
      extraArguments: { type: 'wow', isGuild: true },
    });
  });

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

  it('asks for a WoW Forever guild without a realm', () => {
    const group = { type: 'wow_forever', name: 'tsalab', region: 'eu', blizzardId: 1 } as const;

    expect(toGuildLadder(group, 'TSALAB')).toEqual({
      name: 'TSALAB',
      entities: [{ type: 'wow_forever', name: 'tsalab', region: 'eu' }],
      game: 'WOW_FOREVER',
      extraArguments: { type: 'wow', isGuild: true },
    });
  });
});
