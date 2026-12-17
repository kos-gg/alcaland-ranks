import { ClassicMode } from '@/games/wow/classic/api/classic-types.ts';
import { ClassicLadder } from '@/games/wow/classic/components/view-detail/classic-ladder.tsx';
import { ModeBadge } from '@/games/wow/classic/components/view-detail/mode-badge.tsx';
import { ClassicModeToggle } from './classic-mode-toggle.tsx';
import { EXAMPLE_LADDERS } from './example-ladders.ts';
import './classic-example-ladder.css';

interface ClassicExampleLadderProps {
  mode: ClassicMode;
  onMode: (mode: ClassicMode) => void;
}

/** The real ladder, on a made-up group of the mode picked above it, to look at only. */
export function ClassicExampleLadder({ mode, onMode }: Readonly<ClassicExampleLadderProps>) {
  const example = EXAMPLE_LADDERS[mode]!;

  return (
    <div className="classic-example">
      <ClassicModeToggle mode={mode} onSelect={onMode} label="Mode of the example" />
      <figure className="classic-example-figure" aria-labelledby="classic-example-name">
        <figcaption className="classic-example-head">
          <span id="classic-example-name" className="classic-title classic-example-name">
            {example.name}
          </span>
          <ModeBadge mode={mode} />
          <span className="classic-example-badge">Example</span>
        </figcaption>
        <ClassicLadder
          key={mode}
          characters={example.characters}
          cachedCharacters={example.snapshot}
          pending={[]}
          expandable={false}
        />
      </figure>
    </div>
  );
}
