import './quantile.css';

interface QuantileProps {
  /** The share of all players this season above the character, in percent. */
  quantile: number;
}

export function Quantile({ quantile }: Readonly<QuantileProps>) {
  return (
    <p className="quantile">
      Top{' '}
      <span className="quantile-value num">
        {/* 1.2%, not 1.20%; small ones keep their two decimals, as 0.05%. */}
        {Number(quantile.toFixed(2))}%
      </span>{' '}
      of all players this season
    </p>
  );
}
