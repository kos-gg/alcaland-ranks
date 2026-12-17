import { GameTooltip } from '@/games/wow/components/character-panel/game-tooltip.tsx';
import ssf from '@/games/wow/classic/assets/ssf.jpg';
import { Tombstone } from './tombstone.tsx';
import './character-marks.css';

interface CharacterMarksProps {
  isSelfFound: boolean;
  isDead: boolean;
}

/** The marks of a Hardcore run, beside the name: playing Self-Found, and having died. */
export function CharacterMarks({ isSelfFound, isDead }: Readonly<CharacterMarksProps>) {
  if (!isSelfFound && !isDead) return null;
  return (
    // A tap on a mark shows its tooltip, not the row's details.
    <span className="character-marks" onClick={(e) => e.stopPropagation()}>
      {isSelfFound && (
        <GameTooltip
          label="Self-Found Adventurer"
          className="character-mark"
          content={
            <>
              <p className="character-marks-title">Self-Found Adventurer</p>
              <p>Unable to trade, use the auction house, or send and receive most mail</p>
            </>
          }
        >
          <img src={ssf} alt="" />
        </GameTooltip>
      )}
      {isDead && (
        <span className="character-dead">
          <Tombstone />
          Dead
        </span>
      )}
    </span>
  );
}
