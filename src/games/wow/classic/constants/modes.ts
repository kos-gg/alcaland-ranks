import { Infinity as InfinityIcon, LucideIcon, Skull } from 'lucide-react';
import { ClassicMode } from '@/games/wow/classic/api/classic-types.ts';

/**
 * The modes a ladder can be created for: the vanilla ones, whose talents Wowhead can show.
 * Each with its mark: Hardcore's one life, Era's that goes on.
 */
export const VANILLA_MODES: { value: ClassicMode; label: string; icon: LucideIcon }[] = [
  { value: 'ERA_HARDCORE', label: 'Hardcore', icon: Skull },
  { value: 'ERA', label: 'Era', icon: InfinityIcon },
];

export const vanillaMode = (mode: ClassicMode | undefined) =>
  VANILLA_MODES.find((m) => m.value === mode);
