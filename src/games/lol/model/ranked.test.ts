import { describe, it, expect } from 'vitest';
import {
  formatTier,
  highestLeague,
  isDiamondOrAbove,
  lpChange,
  nextStep,
  totalLp,
} from './ranked.ts';
import { League } from '@/games/lol/api/lol-types.ts';

const league = (tier: string, rank: string, leaguePoints: number): League => ({
  tier,
  rank,
  leaguePoints,
  gamesPlayed: 10,
  winrate: 0.5,
  teamPosition: 'TOP',
  matches: [],
});

describe('totalLp', () => {
  it('ranks a higher division above more LP in a lower one', () => {
    expect(totalLp(league('GOLD', 'I', 0))).toBeGreaterThan(totalLp(league('GOLD', 'II', 99)));
    expect(totalLp(league('PLATINUM', 'IV', 0))).toBeGreaterThan(totalLp(league('GOLD', 'I', 99)));
  });

  it('puts apex tiers on one continuous LP scale above Diamond I', () => {
    expect(totalLp(league('MASTER', 'I', 0))).toBeGreaterThan(totalLp(league('DIAMOND', 'I', 99)));
    expect(totalLp(league('CHALLENGER', 'I', 900)) - totalLp(league('GRANDMASTER', 'I', 500))).toBe(
      400,
    );
  });
});

describe('lpChange', () => {
  it('counts LP across a promotion and a demotion', () => {
    expect(lpChange(league('GOLD', 'I', 10), league('GOLD', 'II', 80))).toBe(30);
    expect(lpChange(league('DIAMOND', 'I', 75), league('MASTER', 'I', 0))).toBe(-25);
  });

  it('has no change for a player without both snapshots', () => {
    expect(lpChange(league('GOLD', 'I', 10), null)).toBeNull();
    expect(lpChange(null, league('GOLD', 'I', 10))).toBeNull();
  });
});

describe('formatTier', () => {
  it('drops the division for apex tiers', () => {
    expect(formatTier(league('GOLD', 'I', 1))).toBe('Gold I');
    expect(formatTier(league('GRANDMASTER', 'I', 512))).toBe('Grandmaster');
  });
});

describe('isDiamondOrAbove', () => {
  it('counts Diamond and the apex tiers, not Emerald', () => {
    expect(isDiamondOrAbove(league('DIAMOND', 'IV', 0))).toBe(true);
    expect(isDiamondOrAbove(league('CHALLENGER', 'I', 900))).toBe(true);
    expect(isDiamondOrAbove(league('EMERALD', 'I', 99))).toBe(false);
  });
});

describe('highestLeague', () => {
  it('is the league with the most LP, the one the ladder puts first', () => {
    const emerald = league('EMERALD', 'I', 99);
    const diamond = league('DIAMOND', 'IV', 0);
    expect(highestLeague([emerald, diamond, league('GOLD', 'I', 50)])).toBe(diamond);
  });

  it('is none for a ladder where nobody is ranked', () => {
    expect(highestLeague([])).toBeNull();
  });
});

describe('nextStep', () => {
  it('is the next division, or the next tier from a division I', () => {
    expect(nextStep(league('GOLD', 'II', 75))).toEqual({ lpToGo: 25, name: 'Gold I' });
    expect(nextStep(league('GOLD', 'I', 40))).toEqual({ lpToGo: 60, name: 'Platinum IV' });
    expect(nextStep(league('DIAMOND', 'I', 90))).toEqual({ lpToGo: 10, name: 'Master' });
  });

  it('is none in the apex tiers, which have no divisions', () => {
    expect(nextStep(league('MASTER', 'I', 120))).toBeNull();
  });
});
