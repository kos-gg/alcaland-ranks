import { useSearchParams } from 'react-router-dom';

/** The invitation a ladder's link carries, if any, and a way to take it off the link. */
export function useInvitationToken() {
  const [searchParams, setSearchParams] = useSearchParams();

  const dropToken = () =>
    setSearchParams(
      (params) => {
        params.delete('invite');
        return params;
      },
      { replace: true },
    );

  return { token: searchParams.get('invite'), dropToken };
}
