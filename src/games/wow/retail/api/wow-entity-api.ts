import { checkEntity, checkGuild } from '@/features/views/api/entityApi.ts';
import { GuildVerifyResult, VerifyResult, ViewGroup } from '@/features/views/api/view-types.ts';
import { NewLadder } from '@/features/views/api/viewApi.ts';

export interface EntityRef {
  name: string;
  region: string;
  realm: string;
}

export const entityKey = ({ name, realm, region }: EntityRef): string =>
  `${name.trim().toLowerCase()}|${realm}|${region}`;

export const verifyEntity = ({ name, region, realm }: EntityRef): Promise<VerifyResult> =>
  checkEntity<EntityRef>(
    'WOW',
    { type: 'wow', name, region, realm },
    (answered) => entityKey(answered) === entityKey({ name, region, realm }),
  );

export const verifyGuild = ({ name, region, realm }: EntityRef): Promise<GuildVerifyResult> =>
  checkGuild({ game: 'WOW', name: name.trim(), region, realm });

/** The ladder to ask for to join the one a guild already has. */
export const toGuildLadder = (
  { type, name, region, realm }: ViewGroup,
  ladderName: string,
): NewLadder => ({
  name: ladderName,
  entities: [{ type, name, region, realm }],
  game: 'WOW',
  extraArguments: { type: 'wow', isGuild: true },
});
