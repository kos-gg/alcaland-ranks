import { LolPlayer } from '@/games/lol/api/lol-types.ts';
import { profileIconUrl } from '@/games/lol/api/data-dragon.ts';
import { positionOf } from '@/games/lol/model/positions.ts';

interface PlayerIdentityProps {
  player: LolPlayer;
  /** The role they play most in the queue, if they're ranked in it. */
  teamPosition: string | undefined;
  dataDragonVersion: string | undefined;
}

/** Who a player is on the ladder: their icon, Riot ID, the role they play most and their alias. */
export function PlayerIdentity({
  player,
  teamPosition,
  dataDragonVersion,
}: Readonly<PlayerIdentityProps>) {
  const position = teamPosition && positionOf(teamPosition);

  return (
    <>
      {dataDragonVersion ? (
        <img
          className="lol-player-icon"
          src={profileIconUrl(dataDragonVersion, player.summonerIcon)}
          alt=""
          aria-hidden={true}
        />
      ) : (
        <span className="lol-player-icon lol-player-icon--empty" aria-hidden={true} />
      )}
      <span className="lol-player-id">
        <span className="lol-player-names">
          <span className="lol-player-name">{player.summonerName}</span>
          <span className="lol-player-tag">#{player.summonerTag}</span>
        </span>
        {(position || player.alias) && (
          <span className="lol-player-more">
            {position && (
              <img
                className="lol-player-role"
                src={position.icon}
                alt={position.label}
                title={`Plays mostly ${position.label}`}
              />
            )}
            {player.alias && (
              <span className="lol-player-alias" title="Alias">
                {player.alias}
              </span>
            )}
          </span>
        )}
      </span>
    </>
  );
}
