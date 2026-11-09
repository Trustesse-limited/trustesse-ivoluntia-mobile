import { useCallback, useEffect, useState } from 'react';

/**
 * Seconds-remaining countdown, e.g. "Resend code in 0:27".
 * React note: a custom hook is a function starting with `use` that bundles state and effects.
 * Think of a small reusable injectable with its own lifecycle.
 */
export function useCountdown(initialSeconds: number) {
  const [remaining, setRemaining] = useState(initialSeconds);

  useEffect(() => {
    if (remaining <= 0) return;
    const id = setTimeout(() => setRemaining((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [remaining]);

  const restart = useCallback(() => setRemaining(initialSeconds), [initialSeconds]);
  const label = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;

  return { remaining, done: remaining <= 0, restart, label };
}
