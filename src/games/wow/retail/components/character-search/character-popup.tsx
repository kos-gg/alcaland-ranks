import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { regionLabel } from '@/games/wow/constants/regions.ts';
import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { EntityRef } from '@/games/wow/retail/api/wow-entity-api.ts';
import { useCharacter } from '@/games/wow/retail/hooks/useCharacter.ts';
import { displayName } from '@/games/wow/retail/model/character-search.ts';
import { CharacterDetails } from './character-details.tsx';
import { CharacterPending } from './character-pending.tsx';
import '@/features/views/components/shared/dialog.css';
import '@/features/views/components/shared/form-controls.css';
import './character-popup.css';

interface CharacterPopupProps {
  character: EntityRef;
  onClose: () => void;
  onClosed: () => void;
}

export const CharacterPopup = ({ character, onClose, onClosed }: Readonly<CharacterPopupProps>) => {
  const { profile, updated, isSyncing, failure, canUpdate, update, retry } =
    useCharacter(character);

  if (!profile) return <CharacterPending failure={failure} onRetry={retry} />;

  const classIcon = CLASS_IMAGES[getClassImageKey(profile.class)];

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content
          className="dialog-panel character-popup"
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            onClosed();
          }}
        >
          <div className="character-popup-header">
            {classIcon && <img src={classIcon} alt="" className="character-popup-class-icon" />}
            <div className="character-popup-identity">
              <Dialog.Title className="dialog-title">{displayName(profile.name)}</Dialog.Title>
              {profile.guild && <p>&lt;{profile.guild}&gt;</p>}
              <p>
                {profile.realm} ({regionLabel(character.region)})
              </p>
            </div>
            <Dialog.Close className="dialog-close-btn" aria-label="Close">
              <X size={20} />
            </Dialog.Close>
          </div>

          <div className="character-popup-status">
            <p role="status">
              {isSyncing ? `${updated} · Updating…` : updated}
              {failure && <span className="character-popup-failure">{failure.message}</span>}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!canUpdate}
              onClick={update}
            >
              Update
            </button>
          </div>
          <CharacterDetails profile={profile} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
