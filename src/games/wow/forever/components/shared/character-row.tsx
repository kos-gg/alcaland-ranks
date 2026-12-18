import { CheckStatus } from '@/features/views/components/shared/verification-badge.tsx';
import { EntityRowActions } from '@/features/views/components/shared/entity-row-actions.tsx';
import { CharacterRef, isCompleteCharacter } from '@/games/wow/forever/model/character.ts';
import { REGIONS } from '@/games/wow/constants/regions.ts';
import './character-row.css';

interface CharacterRowProps {
  character: CharacterRef;
  status: 'draft' | CheckStatus;
  canRemove: boolean;
  /** The row names a guild: no surname. */
  isGuild?: boolean;
  onChange: (changes: Partial<CharacterRef>) => void;
  onVerify: () => void;
  onRemove: () => void;
}

export function CharacterRow({
  character,
  status,
  canRemove,
  isGuild = false,
  onChange,
  onVerify,
  onRemove,
}: Readonly<CharacterRowProps>) {
  return (
    <div className="forever-character-row">
      <input
        className="form-input"
        placeholder={isGuild ? 'Guild name' : 'Name'}
        aria-label={isGuild ? 'Guild name' : 'Name'}
        value={character.name}
        onChange={(e) => onChange({ name: e.target.value })}
      />
      {!isGuild && (
        <input
          className="form-input"
          placeholder="Surname"
          aria-label="Surname"
          value={character.surname}
          onChange={(e) => onChange({ surname: e.target.value })}
        />
      )}
      <select
        className="form-select form-select-region"
        aria-label="Region"
        value={character.region}
        onChange={(e) => onChange({ region: e.target.value })}
      >
        {REGIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <EntityRowActions
        status={status}
        noun={isGuild ? 'Guild' : 'Character'}
        canVerify={isGuild ? !!character.name.trim() : isCompleteCharacter(character)}
        onVerify={onVerify}
        canRemove={canRemove}
        onRemove={onRemove}
      />
    </div>
  );
}
