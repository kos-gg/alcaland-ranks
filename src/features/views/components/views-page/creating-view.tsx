import { UncheckedEntity } from '@/features/views/api/view-types.ts';
import { useTrackCreation } from '@/features/views/hooks/useTrackCreation.ts';
import { View } from '@/features/views/model/view.ts';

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
