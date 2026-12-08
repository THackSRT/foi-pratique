interface Props {
  value: number;
  label: string;
}

export function ProgressBar({ value, label }: Props) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className="bar" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="bar__fill" style={{ width: `${pct}%` }} />
    </div>
  );
}
