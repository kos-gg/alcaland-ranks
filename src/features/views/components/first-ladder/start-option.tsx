import { ReactNode, useId } from 'react';
import { ChevronRight } from 'lucide-react';
import './start-option.css';

interface StartOptionProps {
  icon: ReactNode;
  title: string;
  text: string;
  /** Starts this way; none for a way that needs nothing from this page, as an invitation. */
  onStart?: () => void;
}

/** One way to start a first ladder: a card that starts it, or that only says how. */
export function StartOption({ icon, title, text, onStart }: Readonly<StartOptionProps>) {
  const titleId = useId();
  const textId = useId();
  const content = (
    <>
      <span className="start-option-icon" aria-hidden={true}>
        {icon}
      </span>
      <span className="start-option-body">
        <span id={titleId} className="start-option-title">
          {title}
        </span>
        <span id={textId} className="start-option-text">
          {text}
        </span>
      </span>
    </>
  );

  return (
    <li>
      {onStart ? (
        <button
          type="button"
          className="start-option start-option--action"
          aria-labelledby={titleId}
          aria-describedby={textId}
          onClick={onStart}
        >
          {content}
          <ChevronRight className="start-option-chevron" aria-hidden={true} />
        </button>
      ) : (
        <div className="start-option">{content}</div>
      )}
    </li>
  );
}
