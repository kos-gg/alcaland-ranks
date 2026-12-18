import './chip.css';

interface LpChipProps {
  /** LP won, or lost when below zero. */
  lp: number;
  title?: string;
}

/** LP won or lost, signed, in the colour of the way it went. */
export function LpChip({ lp, title }: Readonly<LpChipProps>) {
  return (
    <span className={`lol-chip num${lp < 0 ? ' lol-chip--down' : ''}`} title={title}>
      {lp > 0 ? `+${lp}` : `−${Math.abs(lp)}`}
    </span>
  );
}
