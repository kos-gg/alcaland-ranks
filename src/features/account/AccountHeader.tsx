import './AccountHeader.css';

export const AccountHeader = ({ username }: Readonly<{ username: string }>) => (
  <div className="account-header">
    <span className="account-header-avatar" aria-hidden={true}>
      {username.charAt(0).toUpperCase()}
    </span>
    <h1 className="account-header-name">{username}</h1>
  </div>
);
