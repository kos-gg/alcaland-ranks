import './SignupSteps.css';

const STEPS = ['Request', 'We review it', 'Create account'] as const;

interface SignupStepsProps {
  current: (typeof STEPS)[number];
}

export const SignupSteps = ({ current }: Readonly<SignupStepsProps>) => (
  <ol className="signup-steps" aria-label="How you get an account">
    {STEPS.map((step, i) => (
      <li
        key={step}
        className={i < STEPS.indexOf(current) ? 'signup-step signup-step--done' : 'signup-step'}
        aria-current={step === current ? 'step' : undefined}
      >
        <span className="signup-step-bar" />
        {step}
      </li>
    ))}
  </ol>
);
