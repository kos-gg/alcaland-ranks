import { Queue } from '@/games/lol/api/lol-types.ts';
import './queue-toggle.css';

const QUEUES: { value: Queue; label: string }[] = [
  { value: 'solo', label: 'Solo/Duo' },
  { value: 'flex', label: 'Flex' },
];

interface QueueToggleProps {
  queue: Queue;
  onSelect: (queue: Queue) => void;
  /** What the group is called by a screen reader. */
  label?: string;
}

/** Which ranked queue: the one a ladder is ranked by, or the landing's example shows. */
export function QueueToggle({ queue, onSelect, label = 'Queue' }: Readonly<QueueToggleProps>) {
  return (
    <div className="lol-segmented" role="group" aria-label={label}>
      {QUEUES.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          className={`lol-segmented-btn${queue === value ? ' lol-segmented-btn--active' : ''}`}
          aria-pressed={queue === value}
          onClick={() => onSelect(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
