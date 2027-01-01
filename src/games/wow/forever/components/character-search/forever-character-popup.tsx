import { CSSProperties } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { formatDistanceToNow } from 'date-fns';
import { X } from 'lucide-react';
import { CLASS_COLORS, getClassSlug } from '@/games/wow/class-colors.ts';
import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { getRaceImage } from '@/games/wow/race-images.ts';
import { regionLabel } from '@/games/wow/constants/regions.ts';
import { CharacterPending } from '@/games/wow/components/character-search/character-pending.tsx';
import { CharacterStatus } from '@/games/wow/components/character-search/character-status.tsx';
import { CharacterPanel } from '@/games/wow/forever/components/view-detail/character-panel/character-panel.tsx';
import { useCharacter } from '@/games/wow/forever/hooks/useCharacter.ts';
import { CharacterRef } from '@/games/wow/forever/model/character.ts';
import { formatItemLevel, toFullName } from '@/games/wow/forever/model/character-search.ts';
import '@/features/views/components/shared/dialog.css';
import '@/games/wow/components/character-search/character-popup.css';
import './forever-character-popup.css';

interface ForeverCharacterPopupProps {
  character: CharacterRef;
  onClose: () => void;
  onClosed: () => void;
}

export const ForeverCharacterPopup = ({
  character,
  onClose,
  onClosed,
}: Readonly<ForeverCharacterPopupProps>) => {
  const { profile, updated, isSyncing, failure, canUpdate, update, retry } =
    useCharacter(character);

  if (!profile) return <CharacterPending failure={failure} onRetry={retry} />;

  const portraitFallback =
    getRaceImage(profile.race, profile.gender) ??
    CLASS_IMAGES[getClassImageKey(profile.characterClass)];
  const facts = [
    ['Level', profile.level],
    ['Item level', formatItemLevel(profile.equippedItemLevel)],
    ['Class', profile.characterClass],
    ['Race', profile.race],
    ['Ruleset', profile.ruleset],
    ['Last login', formatDistanceToNow(profile.lastLogin, { addSuffix: true })],
  ];

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content
          className="dialog-panel character-popup forever-popup"
          style={
            { '--class-color': CLASS_COLORS[getClassSlug(profile.characterClass)] } as CSSProperties
          }
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            onClosed();
          }}
        >
          <div className="character-popup-header">
            <img
              src={profile.avatar ?? portraitFallback}
              alt=""
              className="character-popup-image"
              onError={(e) => (e.currentTarget.src = portraitFallback)}
            />
            <div className="character-popup-identity">
              <Dialog.Title className="dialog-title">{toFullName(profile)}</Dialog.Title>
              {profile.guild && <p>&lt;{profile.guild}&gt;</p>}
              <p>{regionLabel(profile.region)}</p>
            </div>
            <Dialog.Close className="dialog-close-btn" aria-label="Close">
              <X size={20} />
            </Dialog.Close>
          </div>

          <CharacterStatus
            updated={updated}
            isSyncing={isSyncing}
            failure={failure}
            canUpdate={canUpdate}
            onUpdate={update}
          />

          <dl className="forever-popup-facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <CharacterPanel id="forever-popup-panel" character={profile} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
