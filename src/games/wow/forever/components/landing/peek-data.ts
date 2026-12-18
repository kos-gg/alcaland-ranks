import { WowProfessions } from '@/games/wow/forever/api/forever-types.ts';

const ICON = 'https://render.worldofwarcraft.com/forever-eu/icons/56/';

const profession = (
  id: number,
  name: string,
  skillPoints: number,
  maxSkillPoints: number,
  icon: number,
) => ({ id, name, skillPoints, maxSkillPoints, icon: `${ICON}${icon}.jpg` });

/** A hunter's professions at 60. */
export const HUNTER_PROFESSIONS: WowProfessions = {
  primaries: [
    profession(393, 'Skinning', 300, 300, 134366),
    profession(202, 'Engineering', 300, 300, 136243),
  ],
  secondaries: [
    profession(185, 'Cooking', 2, 75, 133971),
    profession(356, 'Fishing', 136, 225, 136245),
    profession(129, 'First Aid', 40, 75, 135966),
  ],
};
