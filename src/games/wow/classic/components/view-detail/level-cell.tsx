import { formatXp, levelProgress } from '@/games/wow/model/experience.ts';
import './level-cell.css';

interface LevelCellProps {
  level: number;
  experience: number;
  levelGain: number;
}

/** The level, large; under it, as o7gg had it, the experience left for the next. None at 60. */
export function LevelCell({ level, experience, levelGain }: Readonly<LevelCellProps>) {
  const progress = levelProgress(level, experience);

  return (
    <td className="level-cell">
      <div className="level-cell-level">
        <span className="level-cell-value num">
          <span className="sr-only">Level </span>
          {level}
        </span>
        {levelGain > 0 && (
          <span className="classic-gain num" title="Gained last 24h">
            +{levelGain}
          </span>
        )}
      </div>
      {progress && (
        <>
          <div className="level-cell-track" aria-hidden={true}>
            <div className="level-cell-fill" style={{ width: `${progress.fraction * 100}%` }} />
          </div>
          <div className="level-cell-xp num">
            {formatXp(progress.experience)} / {formatXp(progress.required)} XP
          </div>
        </>
      )}
    </td>
  );
}
