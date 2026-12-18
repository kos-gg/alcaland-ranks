import { describe, expect, it } from 'vitest';
import { toGuildLadder } from './wow-entity-api.ts';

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
});
