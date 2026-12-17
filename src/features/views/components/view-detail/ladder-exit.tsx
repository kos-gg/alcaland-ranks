import { useLadderData } from '@/features/views/hooks/useLadderData.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { isShared } from '@/features/views/model/view.ts';
import { DeleteLadderButton } from './delete-ladder-button.tsx';
import { LeaveLadderButton } from './leave-ladder-button.tsx';

/**
 * How an owner gets rid of a ladder, last among its actions: as the list does, one others own
 * too, or a guild's, is left, and one only theirs is deleted. Nothing until it is known whose
 * it is, and whether it is a guild's.
 */
export function LadderExit({ viewId }: Readonly<{ viewId: string | undefined }>) {
  const { view, isOwner } = useView(viewId);
  const { viewName, group } = useLadderData(viewId);

  if (!viewId || !view || !isOwner || group === undefined) return null;
  return group || isShared(view) ? (
    <LeaveLadderButton viewId={viewId} viewName={viewName} />
  ) : (
    <DeleteLadderButton viewId={viewId} viewName={viewName} />
  );
}
