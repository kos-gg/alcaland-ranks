import { ReactNode, useId, useState } from 'react';
import { Info } from 'lucide-react';
import './AuthField.css';

interface AuthFieldProps {
  label: string;
  type: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  error?: string;
  rules?: { text: ReactNode; isOpen: boolean; onToggle: () => void };
}

export const AuthField = ({
  label,
  type,
  value,
  onChange,
  autoComplete,
  error,
  rules,
}: Readonly<AuthFieldProps>) => {
  const id = useId();
  const [isRevealed, setIsRevealed] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="auth-field">
      <div className="auth-field-head">
        <label htmlFor={id} className="auth-field-label">
          {label}
        </label>
        {rules && (
          <button
            type="button"
            className="auth-field-info"
            aria-label={`${label} rules`}
            aria-expanded={rules.isOpen}
            onClick={rules.onToggle}
          >
            <Info size={16} aria-hidden={true} />
          </button>
        )}
        {isPassword && (
          <button
            type="button"
            className="auth-field-reveal"
            aria-label={`${isRevealed ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            onClick={() => setIsRevealed(!isRevealed)}
          >
            {isRevealed ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      <input
        id={id}
        type={isPassword && isRevealed ? 'text' : type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="auth-field-input"
        autoComplete={autoComplete}
        autoCapitalize="none"
        spellCheck={false}
        aria-invalid={error !== undefined}
        aria-describedby={`${id}-error ${id}-rules`}
        required
      />
      {error && (
        <p id={`${id}-error`} className="auth-field-error" role="alert">
          {error}
        </p>
      )}
      {rules?.isOpen && (
        <p id={`${id}-rules`} className="auth-field-rules">
          {rules.text}
        </p>
      )}
    </div>
  );
};
