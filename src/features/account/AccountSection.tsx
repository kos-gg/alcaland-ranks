import { ReactNode, useId } from 'react';
import './AccountSection.css';

interface AccountSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export const AccountSection = ({ title, description, children }: Readonly<AccountSectionProps>) => {
  const titleId = useId();

  return (
    <section className="account-section" aria-labelledby={titleId}>
      <div>
        <h2 id={titleId} className="account-section-title">
          {title}
        </h2>
        {description && <p className="account-section-text">{description}</p>}
      </div>
      <div>{children}</div>
    </section>
  );
};
