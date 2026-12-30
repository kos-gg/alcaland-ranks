import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import './game-intro.css';

interface GameIntroStep {
  title: string;
  text: string;
}

interface GameIntroProps {
  logo: string;
  logoAlt: string;
  title: string;
  text: ReactNode;
  note: string;
  /** The game's landing, where signing in comes back to. */
  from: string;
  /** A made-up ladder beside the pitch. */
  example: ReactNode;
  steps: GameIntroStep[];
  /** Sections of the game's own, between the pitch and how it works. */
  children?: ReactNode;
}

/** What a visitor who isn't signed in sees: what the site does, before asking for an account. */
export function GameIntro({
  logo,
  logoAlt,
  title,
  text,
  note,
  from,
  example,
  steps,
  children,
}: Readonly<GameIntroProps>) {
  return (
    <div className="page">
      <div className="page-inner game-intro">
        <section className="game-intro-hero">
          <div className="game-intro-pitch">
            <img src={logo} alt={logoAlt} className="game-intro-logo" />
            <h1 className="game-intro-title">{title}</h1>
            <p className="game-intro-text">{text}</p>
            <div className="game-intro-actions">
              <Link to="/login" state={{ from }} className="game-intro-cta">
                <Plus className="game-intro-cta-icon" aria-hidden={true} />
                Sign in to create a ladder
              </Link>
              <a href="#how-it-works" className="game-intro-more">
                How it works
              </a>
            </div>
            <p className="game-intro-note">
              Creating a ladder takes an account. Anyone can open one from its link, no account
              needed.{' '}
              <Link to="/signup" state={{ from }} className="game-intro-signup">
                Request an account
              </Link>
            </p>
            <p className="game-intro-note">{note}</p>
          </div>
          <div className="game-intro-example">{example}</div>
        </section>

        {children}

        <section className="game-intro-section" aria-labelledby="how-it-works">
          <h2 id="how-it-works" className="game-intro-section-title">
            How it works
          </h2>
          <ol className="game-intro-steps">
            {steps.map((step, i) => (
              <li key={step.title} className="game-intro-card">
                <span className="game-intro-step-number num" aria-hidden={true}>
                  {i + 1}
                </span>
                <h3 className="game-intro-card-title">{step.title}</h3>
                <p className="game-intro-card-text">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
