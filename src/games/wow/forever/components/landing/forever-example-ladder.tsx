import { ForeverLadder } from '@/games/wow/forever/components/view-detail/forever-ladder.tsx';
import { EXAMPLE_CHARACTERS, EXAMPLE_SNAPSHOT } from './example-characters.ts';
import './forever-example-ladder.css';

/** The real ladder, on a made-up leveling group, to look at: its rows open nothing. */
export function ForeverExampleLadder() {
  return (
    <figure className="forever-example" aria-labelledby="forever-example-name">
      <figcaption className="forever-example-head">
        <span id="forever-example-name" className="forever-example-name">
          Fresh Start Crew
        </span>
        <span className="forever-example-badge">Example</span>
      </figcaption>
      <ForeverLadder
        characters={EXAMPLE_CHARACTERS}
        cachedCharacters={EXAMPLE_SNAPSHOT}
        pending={[]}
        expandable={false}
      />
    </figure>
  );
}
