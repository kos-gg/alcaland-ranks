import { UncheckedEntity } from '@/features/views/api/view-types.ts';
import { useTrackCreation } from '@/features/views/hooks/useTrackCreation.ts';
import { View } from '@/features/views/model/view.ts';

/** Follows a ladder being created from any page. It draws nothing: the list shows the ladder. */
export const CreatingView = ({
  view,
  formatEntity,
}: {
  view: View;
  formatEntity: (entity: UncheckedEntity) => string;
}) => {
  useTrackCreation(view, formatEntity);
  return null;
};
