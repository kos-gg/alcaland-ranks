import { Check } from 'lucide-react';
import './SignupSteps.css';

const STEPS = ['Request', 'We review it', 'Create account'] as const;

interface SignupStepsProps {
  current: (typeof STEPS)[number];
}

export const SignupSteps = ({ current }: Readonly<SignupStepsProps>) => (
  <ol className="signup-steps" aria-label="How you get an account">
    {STEPS.map((step, i) => {
      const isDone = i < STEPS.indexOf(current);
      return (
        <li
          key={step}
          className={isDone ? 'signup-step signup-step--done' : 'signup-step'}
          aria-current={step === current ? 'step' : undefined}
        >
          <span className="signup-step-dot" aria-hidden={true}>
            {isDone ? <Check size={16} strokeWidth={3} /> : i + 1}
          </span>
          {step}
        </li>
      );
    })}
  </ol>
);
