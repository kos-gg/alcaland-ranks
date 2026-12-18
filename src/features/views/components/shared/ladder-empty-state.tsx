import './empty-state.css';

interface LadderEmptyStateProps {
  /** What the ladder ranks, in the plural: "characters", "players". */
  noun: string;
  text?: string;
  /** Opens the editor; null when the visitor can't add anyone. */
  onAdd: (() => void) | null;
}

/** A ladder with nobody in it yet. */
export function LadderEmptyState({ noun, text, onAdd }: Readonly<LadderEmptyStateProps>) {
  return (
    <div className="empty-state">
      <h3 className="empty-title">No {noun} in this ladder</h3>
      {text && <p className="empty-text">{text}</p>}
      {onAdd && (
        <button className="empty-add-btn" onClick={onAdd}>
          + Add
        </button>
      )}
    </div>
  );
}
