import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { LogOut, ChevronDown, CircleUser } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';
import { logout } from '@/features/auth/authApi.ts';
import { viewKeys } from '@/features/views/api/viewQueries.ts';
import { GameSlug } from '@/shared/game/game.ts';
import './account-menu.css';

interface AccountMenuProps {
  username: string;
  game: GameSlug;
}

export function AccountMenu({ username, game }: Readonly<AccountMenuProps>) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    navigate(`/${game}`);
    await logout();
    queryClient.removeQueries({ queryKey: viewKeys.ownList() });
    queryClient.removeQueries({ queryKey: viewKeys.followed() });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="user-menu-btn" aria-label={`Account: ${username}`}>
          <span className="user-menu-avatar" aria-hidden={true}>
            {username.charAt(0).toUpperCase()}
          </span>
          <ChevronDown className="user-menu-chevron" aria-hidden={true} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuContent
          className="user-menu-content"
          align="end"
          sideOffset={6}
          collisionPadding={12}
        >
          <DropdownMenuLabel className="user-menu-identity">
            <span className="eyebrow">Signed in as</span>
            <span className="user-menu-identity-name">{username}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="user-menu-separator" />
          <DropdownMenuItem className="user-menu-item" asChild>
            <Link to="/account" state={{ cameFrom: game }}>
              <CircleUser className="user-menu-item-icon" aria-hidden={true} />
              Your account
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            className="user-menu-item user-menu-item--danger"
            onSelect={handleLogout}
          >
            <LogOut className="user-menu-item-icon" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenu>
  );
}
