import { useLocation, useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks.ts';
import { selectIsAuthenticated } from '@/app/authSlice.ts';

/** Runs an action for a signed-in user; anyone else goes to the login and back to the page. */
export function useRequireLogin() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  return (action: () => void) => {
    if (isAuthenticated) action();
    else navigate('/login', { state: { from: pathname + search } });
  };
}
