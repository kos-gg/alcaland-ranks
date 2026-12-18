import { useLayoutEffect } from 'react';
import { ClassicMode } from '@/games/wow/classic/api/classic-types.ts';

/**
 * Dresses the page in the look of a ladder's mode. Hardcore's is the game's own, so only Era
 * marks <html>: there, as the game's theme, so dialogs portalled into <body> take it too.
 */
export function useClassicModeTheme(mode: ClassicMode | undefined) {
  useLayoutEffect(() => {
    if (mode !== 'ERA') return;
    document.documentElement.dataset.classicMode = 'era';
    return () => {
      delete document.documentElement.dataset.classicMode;
    };
  }, [mode]);
}
