import { CheckStatus } from '@/features/views/components/shared/verification-badge.tsx';
import { EntityRowActions } from '@/features/views/components/shared/entity-row-actions.tsx';
import { RealmSelect } from '@/games/wow/components/realm-select.tsx';
import { CharacterFields } from '@/games/wow/retail/hooks/useCharacterRows.ts';
import { realmsOf } from '@/games/wow/retail/utils.ts';
import './character-row.css';

interface CharacterRowProps {
  character: CharacterFields;
  status: 'draft' | CheckStatus;
  canRemove: boolean;
  /** The row names a guild. */
  isGuild?: boolean;
  onChange: (changes: Partial<CharacterFields>) => void;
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
    <div className="entity-row">
      <input
        className="form-input"
        placeholder={isGuild ? 'Guild name' : 'Name'}
        aria-label={isGuild ? 'Guild name' : 'Name'}
        value={character.name}
        onChange={(e) => onChange({ name: e.target.value })}
      />

      <RealmSelect
        realms={realmsOf(character.region)}
        region={character.region}
        realm={character.realm}
        onRegionChange={(region) => onChange({ region })}
        onRealmChange={(realm) => onChange({ realm })}
      />

      <EntityRowActions
        status={status}
        noun={isGuild ? 'Guild' : 'Character'}
        canVerify={!!character.name && !!character.realm}
        onVerify={onVerify}
        canRemove={canRemove}
        onRemove={onRemove}
      />
    </div>
  );
}
