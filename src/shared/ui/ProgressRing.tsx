interface Props {
  /** Valeur entre 0 et 1. */
  value: number;
  size?: number;
  label?: string;
}

export function ProgressRing({ value, size = 96, label }: Props) {
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, value));

  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} role="img" aria-label={label ?? `${Math.round(clamped * 100)} %`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--c-green-100)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--c-green-500)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.4s ease' }}
        />
      </svg>
      <span className="ring__label" aria-hidden="true">
        {Math.round(clamped * 100)}%
      </span>
    </div>
  );
}
