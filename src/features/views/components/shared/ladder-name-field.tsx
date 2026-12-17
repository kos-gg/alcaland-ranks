import { useId } from 'react';

interface LadderNameFieldProps {
  value: string;
  onChange: (name: string) => void;
  placeholder: string;
}

/** The name the user gives a new ladder. */
export function LadderNameField({ value, onChange, placeholder }: Readonly<LadderNameFieldProps>) {
  const id = useId();

  return (
    <div className="form-field">
      <label className="form-label" htmlFor={id}>
        Ladder name
      </label>
      <input
        id={id}
        className="form-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}
