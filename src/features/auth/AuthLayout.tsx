import { ReactNode, useEffect, useRef } from 'react';
import './AuthLayout.css';

interface AuthLayoutProps {
  mark: ReactNode;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}

export const AuthLayout = ({ mark, title, lead, children }: Readonly<AuthLayoutProps>) => {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => titleRef.current?.focus(), [title]);

  return (
    <div className="auth-page">
      <div className="auth-column">
        <div className="auth-head">
          {mark}
          <h1 ref={titleRef} tabIndex={-1} className="auth-title">
            {title}
          </h1>
          {lead && <p className="auth-lead">{lead}</p>}
        </div>
        {children}
      </div>
    </div>
  );
};
