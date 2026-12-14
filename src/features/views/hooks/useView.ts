import { useQuery } from '@tanstack/react-query';
import { useAppSelector } from '@/app/hooks.ts';
import { selectUsername } from '@/app/authSlice.ts';
import { ApiError } from '@/shared/api/ApiError.ts';
import { viewKeys, fetchView } from '@/features/views/api/viewQueries.ts';
import { isViewId } from '@/features/views/utils.ts';

export function useView(viewId: string | undefined) {
  const username = useAppSelector(selectUsername);
  const safeViewId = viewId ?? '';

  const { data: view, error } = useQuery({
    queryKey: viewKeys.detail(safeViewId),
    queryFn: () => fetchView(safeViewId),
    enabled: isViewId(viewId) && username !== null,
    retry: false,
    meta: { isBackground: true },
  });

  const isOwner = username !== null && !!view?.owners.includes(username);
  // The backend only shows this to the ladder's owners, and to admins.
  const isForbidden = error instanceof ApiError && error.statusCode === 403;

  return {
    view: view ?? null,
    isOwner,
    /** False too while it isn't known, unlike `!isOwner`. */
    isSomeoneElses: view ? !isOwner : isForbidden,
  };
}
