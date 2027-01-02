import { CSSProperties } from 'react';
import { CLASS_TEXT_COLORS, getClassSlug } from '@/games/wow/class-colors.ts';
import './class-name.css';

interface ClassNameProps {
  name: string;
  characterClass: string | undefined;
}

export const ClassName = ({ name, characterClass = '' }: Readonly<ClassNameProps>) => (
  <span
    className="character-search-name"
    style={{ '--class-color': CLASS_TEXT_COLORS[getClassSlug(characterClass)] } as CSSProperties}
  >
    {name}
  </span>
);
