import { useCallback, useState } from 'react';

/** Compteur de répétitions, avec retour haptique léger quand il est disponible. */
export function useCounter(target: number) {
  const [count, setCount] = useState(0);
  const done = count >= target;

  const increment = useCallback(() => {
    setCount((c) => {
      const next = Math.min(c + 1, target);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(next === target ? [30, 40, 30] : 10);
      }
      return next;
    });
  }, [target]);

  const reset = useCallback(() => setCount(0), []);

  return { count, done, increment, reset };
}
