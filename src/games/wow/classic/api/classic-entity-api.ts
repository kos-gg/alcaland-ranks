import { checkEntity, checkGuild } from '@/features/views/api/entityApi.ts';
import { GuildVerifyResult, VerifyResult, ViewGroup } from '@/features/views/api/view-types.ts';
import {
  ClassicGroup,
  ClassicMode,
  ClassicSettings,
} from '@/games/wow/classic/api/classic-types.ts';
import { NewLadder } from '@/features/views/api/viewApi.ts';
import { CharacterRef, characterKey } from '@/games/wow/classic/model/character.ts';

export const toEntityRequest = (
  { name, realm, region, alias, blizzardId }: CharacterRef,
  mode: ClassicMode,
) => ({
  type: 'wow',
  name: name.trim(),
  realm,
  region,
  mode,
  alias,
  blizzardId,
});

export const verifyCharacter = (
  character: CharacterRef,
  mode: ClassicMode,
): Promise<VerifyResult> =>
  checkEntity<CharacterRef>(
    'WOW_CLASSIC',
    toEntityRequest(character, mode),
    (answered) => characterKey(answered) === characterKey(character),
  );

/** A guild is named as a character is: name + realm, within a region. */
export const verifyGuild = (
  { name, realm, region }: CharacterRef,
  mode: ClassicMode,
): Promise<GuildVerifyResult> =>
  checkGuild({ game: 'WOW_CLASSIC', name: name.trim(), region, realm, mode });

/** The ladder to ask for to join the one a guild already has, in the guild's mode. */
export const toGuildLadder = (group: ViewGroup, ladderName: string): NewLadder => {
  // A Classic guild always comes with the mode it plays.
  const { type, name, region, realm, mode } = group as ClassicGroup;
  const settings: ClassicSettings = { type: 'wow_classic', mode, isGuild: true };
  return {
    name: ladderName,
    entities: [{ type, name, region, realm, mode }],
    game: 'WOW_CLASSIC',
    extraArguments: settings,
  };
};
