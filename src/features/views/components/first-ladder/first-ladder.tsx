import { ReactNode } from 'react';
import './first-ladder.css';

interface FirstLadderProps {
  title: string;
  text: string;
  /** The ways to start, as StartOptions. */
  children: ReactNode;
  /** A made-up ladder of the game, to show what the user is about to get. */
  example: ReactNode;
}

/** What a signed-in user with no ladder sees: how to start, beside what they will get. */
export function FirstLadder({ title, text, children, example }: Readonly<FirstLadderProps>) {
  return (
    <section className="first-ladder" aria-labelledby="first-ladder-title">
      <div className="first-ladder-start">
        <h2 id="first-ladder-title" className="first-ladder-title">
          {title}
        </h2>
        <p className="first-ladder-text">{text}</p>
        <ul className="first-ladder-options">{children}</ul>
      </div>
      <div className="first-ladder-example">
        <div className="first-ladder-example-frame">{example}</div>
      </div>
    </section>
  );
}
