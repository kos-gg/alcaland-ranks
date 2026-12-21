import { Navigate, useParams } from 'react-router-dom';
import { isViewId } from '@/features/views/utils.ts';

export function LegacyViewRedirect() {
  const { viewId } = useParams();
  return <Navigate to={isViewId(viewId) ? `/wow/${viewId}` : '/'} replace />;
}
