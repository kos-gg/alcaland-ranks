import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import logo from '@/games/wow/retail/assets/logo.webp';
import { ExampleLadder } from './example-ladder.tsx';
import './wow-intro.css';

const STEPS = [
  {
    title: 'Create a ladder',
    text: 'Pick characters by name and realm, or add a whole guild and let its roster fill the ladder.',
  },
  {
    title: 'Watch it move',
    text: "Scores update every couple of hours, and each update shows who moved up or down. Sync by hand when you can't wait.",
  },
  {
    title: 'Share it',
    text: 'Send the link, invite friends to own it with you, or let them follow it from their own list.',
  },
];

/** What a visitor who isn't signed in sees: what the site does, before asking for an account. */
export function WowIntro({ season }: Readonly<{ season: string | undefined }>) {
  return (
    <div className="page">
      <div className="page-inner wow-intro">
        <section className="wow-intro-hero">
          <div className="wow-intro-pitch">
            <img src={logo} alt="World of Warcraft: Midnight" className="wow-intro-logo" />
            <h1 className="wow-intro-title">Mythic+ ladders for your group</h1>
            <p className="wow-intro-text">
              Add your characters or a whole guild and see who climbs, key by key, through{' '}
              {season ? <span className="wow-intro-season">{season}</span> : 'the season'}.
            </p>
            <div className="wow-intro-actions">
              <Link to="/login" state={{ from: '/wow' }} className="wow-intro-cta">
                <Plus className="wow-intro-cta-icon" aria-hidden={true} />
                Create a ladder
              </Link>
              <a href="#how-it-works" className="wow-intro-more">
                How it works
              </a>
            </div>
            <p className="wow-intro-note">
              Free. Scores come from Raider.IO and update on their own every couple of hours.
            </p>
          </div>
          <ExampleLadder />
        </section>

        <section className="wow-intro-how" aria-labelledby="how-it-works">
          <h2 id="how-it-works" className="wow-intro-how-title">
            How it works
          </h2>
          <ol className="wow-intro-steps">
            {STEPS.map((step, i) => (
              <li key={step.title} className="wow-intro-step">
                <span className="wow-intro-step-number num" aria-hidden={true}>
                  {i + 1}
                </span>
                <h3 className="wow-intro-step-title">{step.title}</h3>
                <p className="wow-intro-step-text">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
