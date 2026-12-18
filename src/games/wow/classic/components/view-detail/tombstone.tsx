import './tombstone.css';

/** The tombstone of who has died, in the colour of the text beside it. */
export function Tombstone() {
  return <span className="tombstone" aria-hidden={true} />;
}
