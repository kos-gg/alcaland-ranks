import { useTrackCreation } from '@/features/views/hooks/useTrackCreation.ts';
import { View } from '@/features/views/model/view.ts';

/** Follows a ladder being created from any page. It draws nothing: the list shows the ladder. */
export const CreatingView = ({ view }: { view: View }) => {
  useTrackCreation(view);
  return null;
};
