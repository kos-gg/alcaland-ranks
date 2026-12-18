import {
  League,
  LolMatch,
  LolPlayer,
  Position,
  Queue,
  QUEUE_KEYS,
} from '@/games/lol/api/lol-types.ts';
import { totalLp } from '@/games/lol/model/ranked.ts';

/** A champion as Riot numbers it, and the role it's played in here. */
type Pick = [championId: number, championName: string, position: Position];

const AHRI: Pick = [103, 'Ahri', 'MIDDLE'];
const ORIANNA: Pick = [61, 'Orianna', 'MIDDLE'];
const LUX: Pick = [99, 'Lux', 'UTILITY'];
const JINX: Pick = [222, 'Jinx', 'BOTTOM'];
const KAISA: Pick = [145, 'Kaisa', 'BOTTOM'];
const EZREAL: Pick = [81, 'Ezreal', 'BOTTOM'];
const LEE_SIN: Pick = [64, 'LeeSin', 'JUNGLE'];
const VIEGO: Pick = [234, 'Viego', 'JUNGLE'];
const THRESH: Pick = [412, 'Thresh', 'UTILITY'];
const NAUTILUS: Pick = [111, 'Nautilus', 'UTILITY'];
const DARIUS: Pick = [122, 'Darius', 'TOP'];
const SETT: Pick = [875, 'Sett', 'TOP'];
const GAREN: Pick = [86, 'Garen', 'TOP'];
const YASUO: Pick = [157, 'Yasuo', 'MIDDLE'];
const LEBLANC: Pick = [7, 'Leblanc', 'MIDDLE'];

/** Who they met in lane, game after game. */
const OPPONENTS: Pick[] = [YASUO, SETT, VIEGO, THRESH, EZREAL, LEBLANC, DARIUS, KAISA];

/** Their last games, newest first, from their form ('W' a win, 'L' a loss) and the champions
 *  they rotate through. Made up, but each game adds up: a win has the better score. */
function gamesOf(id: string, form: string, picks: Pick[]): LolMatch[] {
  return [...form].map((result, i) => {
    const win = result === 'W';
    const [championId, championName, position] = picks[i % picks.length];
    const [vsId, vsName] = OPPONENTS[(i + id.length) % OPPONENTS.length];
    return {
      id: `EXAMPLE_${id}_${i}`,
      championId,
      championName,
      individualPosition: position,
      kills: win ? 6 + (i % 5) : 2 + (i % 3),
      deaths: win ? 1 + (i % 3) : 5 + (i % 2),
      assists: win ? 8 + (i % 6) : 4 + (i % 4),
      wardsPlaced: position === 'UTILITY' ? 28 + i : 9 + (i % 6),
      visionWardsBoughtInGame: 2 + (i % 3),
      totalTimeSpentDead: win ? 40 + i * 9 : 150 + i * 13,
      gameDuration: (24 + ((i * 7) % 13)) * 60 + i * 11,
      gameFinishedCorrectly: true,
      win,
      matchUp: {
        championId: vsId,
        championName: vsName,
        kills: win ? 2 + (i % 3) : 7 + (i % 4),
        deaths: win ? 6 + (i % 2) : 2 + (i % 2),
        assists: win ? 3 + (i % 4) : 6 + (i % 5),
      },
    };
  });
}

interface Standing {
  tier: string;
  rank: string;
  lp: number;
}

const league = ({ tier, rank, lp }: Standing, gamesPlayed: number, matches: LolMatch[]): League => {
  const wins = matches.filter((m) => m.win).length;
  return {
    tier,
    rank,
    leaguePoints: lp,
    gamesPlayed,
    // Their season's win rate, near what their last games say.
    winrate: Math.round((0.42 + (wins / matches.length) * 0.16) * 100) / 100,
    teamPosition: matches.length > 0 ? matches[0].individualPosition : 'MIDDLE',
    matches,
  };
};

interface ExamplePlayer {
  name: string;
  tag: string;
  icon: number;
  level: number;
  alias?: string;
  picks: Pick[];
  /** Where they are in each queue now, a day before, their form and their season's games. */
  solo: { now: Standing; before: Standing; form: string; games: number };
  flex: { now: Standing; before: Standing; form: string; games: number };
}

const PLAYERS: ExamplePlayer[] = [
  {
    name: 'Kitsune Rush',
    tag: 'EUW',
    icon: 4568,
    level: 312,
    alias: 'Marta',
    picks: [AHRI, ORIANNA, AHRI, LUX, AHRI],
    solo: {
      now: { tier: 'DIAMOND', rank: 'II', lp: 64 },
      before: { tier: 'DIAMOND', rank: 'II', lp: 41 },
      form: 'WWLWWWLWWL',
      games: 212,
    },
    flex: {
      now: { tier: 'PLATINUM', rank: 'III', lp: 90 },
      before: { tier: 'PLATINUM', rank: 'III', lp: 90 },
      form: 'LWLWWLLWWL',
      games: 48,
    },
  },
  {
    name: 'Velvet Cannon',
    tag: 'JNX',
    icon: 5367,
    level: 488,
    picks: [JINX, KAISA, JINX, EZREAL],
    solo: {
      now: { tier: 'EMERALD', rank: 'I', lp: 88 },
      before: { tier: 'DIAMOND', rank: 'IV', lp: 6 },
      form: 'LLWLWWLLWL',
      games: 340,
    },
    flex: {
      now: { tier: 'PLATINUM', rank: 'II', lp: 52 },
      before: { tier: 'PLATINUM', rank: 'III', lp: 70 },
      form: 'WWWLWWLWWW',
      games: 61,
    },
  },
  {
    name: 'Blind Monk Ash',
    tag: 'LEE',
    icon: 4884,
    level: 201,
    alias: 'Ash',
    picks: [LEE_SIN, VIEGO, LEE_SIN],
    solo: {
      now: { tier: 'EMERALD', rank: 'IV', lp: 41 },
      before: { tier: 'PLATINUM', rank: 'I', lp: 40 },
      form: 'WWWLWWWLWW',
      games: 158,
    },
    flex: {
      now: { tier: 'GOLD', rank: 'IV', lp: 30 },
      before: { tier: 'GOLD', rank: 'IV', lp: 30 },
      form: 'LWLLWWLWLW',
      games: 22,
    },
  },
  {
    name: 'Lantern Keeper',
    tag: 'SUP',
    icon: 6,
    level: 167,
    picks: [THRESH, NAUTILUS, THRESH],
    solo: {
      now: { tier: 'PLATINUM', rank: 'I', lp: 12 },
      before: { tier: 'PLATINUM', rank: 'I', lp: 90 },
      form: 'LLLWLWWLWL',
      games: 96,
    },
    flex: {
      now: { tier: 'GOLD', rank: 'III', lp: 60 },
      before: { tier: 'GOLD', rank: 'III', lp: 48 },
      form: 'WLWWLWWLLW',
      games: 57,
    },
  },
  {
    name: 'Noxian Bread',
    tag: 'DRS',
    icon: 29,
    level: 95,
    picks: [DARIUS, SETT, DARIUS, GAREN],
    solo: {
      now: { tier: 'GOLD', rank: 'II', lp: 75 },
      before: { tier: 'GOLD', rank: 'II', lp: 59 },
      form: 'WLWWLWLWWL',
      games: 74,
    },
    flex: {
      now: { tier: 'GOLD', rank: 'I', lp: 18 },
      before: { tier: 'GOLD', rank: 'II', lp: 96 },
      form: 'WWLWWLWLWW',
      games: 39,
    },
  },
  {
    name: 'Wind Wall Wally',
    tag: 'YAS',
    icon: 588,
    level: 88,
    picks: [YASUO, YASUO, LEBLANC],
    solo: {
      now: { tier: 'SILVER', rank: 'IV', lp: 3 },
      before: { tier: 'SILVER', rank: 'IV', lp: 24 },
      form: 'LLLWLLWLLL',
      games: 61,
    },
    flex: {
      now: { tier: 'SILVER', rank: 'I', lp: 47 },
      before: { tier: 'SILVER', rank: 'I', lp: 62 },
      form: 'LLWLWLLWLW',
      games: 30,
    },
  },
];

const toPlayer = (p: ExamplePlayer, when: 'now' | 'before'): LolPlayer => ({
  type: 'lol',
  summonerIcon: p.icon,
  summonerLevel: p.level,
  summonerName: p.name,
  summonerTag: p.tag,
  alias: p.alias ?? null,
  leagues: {
    SOLO_Q: league(p.solo[when], p.solo.games, gamesOf(`${p.tag}_SOLO`, p.solo.form, p.picks)),
    FLEX_Q: league(p.flex[when], p.flex.games, gamesOf(`${p.tag}_FLEX`, p.flex.form, p.picks)),
  },
});

/** The landing's example: a made-up group, ranked in both queues. Nobody real. */
export const EXAMPLE_LADDER = {
  name: 'Friday Night Squad',
  players: PLAYERS.map((p) => toPlayer(p, 'now')),
  /** The same group a day before, for the LP and places moved. */
  snapshot: PLAYERS.map((p) => toPlayer(p, 'before')),
};

/** Who the landing opens, to show what a player's details hold: the top of the ladder. */
export const featuredPlayer = (queue: Queue): LolPlayer => {
  const lpOf = (p: LolPlayer) => totalLp(p.leagues[QUEUE_KEYS[queue]]!);
  return EXAMPLE_LADDER.players.reduce((best, p) => (lpOf(p) > lpOf(best) ? p : best));
};
