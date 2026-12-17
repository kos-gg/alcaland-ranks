import { checkEntity, checkGuild } from '@/features/views/api/entityApi.ts';
import { GuildVerifyResult, VerifyResult, ViewGroup } from '@/features/views/api/view-types.ts';
import { NewLadder } from '@/features/views/api/viewApi.ts';
import { CharacterRef, characterKey } from '@/games/wow/forever/model/character.ts';

export const toEntityRequest = ({ name, surname, region, alias }: CharacterRef) => ({
  type: 'wow_forever',
  name: name.trim(),
  surname: surname.trim(),
  region,
  alias,
});

export const verifyCharacter = (character: CharacterRef): Promise<VerifyResult> =>
  checkEntity<CharacterRef>(
    'WOW_FOREVER',
    toEntityRequest(character),
    (answered) => characterKey(answered) === characterKey(character),
  );

/** A guild is named by name + region alone: no surname, and the backend rejects a realm. */
export const toGuildRequest = ({ name, region }: Pick<CharacterRef, 'name' | 'region'>) => ({
  type: 'wow_forever',
  name: name.trim(),
  region,
});

export const verifyGuild = ({ name, region }: CharacterRef): Promise<GuildVerifyResult> =>
  checkGuild({ game: 'WOW_FOREVER', name: name.trim(), region });

/** The ladder to ask for to join the one a guild already has. Forever's guilds have no realm. */
export const toGuildLadder = (
  { type, name, region }: ViewGroup,
  ladderName: string,
): NewLadder => ({
  name: ladderName,
  entities: [{ type, name, region }],
  game: 'WOW_FOREVER',
  extraArguments: { type: 'wow', isGuild: true },
});
