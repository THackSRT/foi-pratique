import { useCounter } from '../useCounter';

interface Props {
  target: number;
  label: string;
}

export function DhikrCounter({ target, label }: Props) {
  const { count, done, increment, reset } = useCounter(target);
  return (
    <div className="counter">
      <button
        type="button"
        className={`counter__tap ${done ? 'is-done' : ''}`}
        onClick={increment}
        aria-label={`${label} : ${count} sur ${target}. Appuyer pour compter.`}
      >
        <span className="counter__value">{count}</span>
        <span className="counter__target">/ {target}</span>
      </button>
      <button type="button" className="button button--ghost counter__reset" onClick={reset} disabled={count === 0}>
        Remettre à zéro
      </button>
    </div>
  );
}
