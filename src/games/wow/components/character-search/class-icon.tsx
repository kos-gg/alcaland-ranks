import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import './class-icon.css';

interface ClassIconProps {
  characterClass: string | undefined;
}

export const ClassIcon = ({ characterClass }: Readonly<ClassIconProps>) => {
  const image = characterClass && CLASS_IMAGES[getClassImageKey(characterClass)];

  return (
    <span className="character-search-class">
      {image && <img src={image} alt={characterClass} title={characterClass} />}
    </span>
  );
};
