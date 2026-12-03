import { useCallback, useEffect, useState } from 'react';

/** Segundos entre envíos de código (backend 023: 60 s entre envíos). */
export const RESEND_COOLDOWN_SECONDS = 60;

/**
 * Cuenta regresiva para «Reenviar código» (RF-06, CA-07). `start()` se llama tras cada envío
 * exitoso; `remaining` vale 0 cuando ya se puede reenviar.
 */
export function useResendCooldown(seconds: number = RESEND_COOLDOWN_SECONDS) {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (remaining <= 0) return undefined;
    const timer = setTimeout(() => setRemaining((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const start = useCallback(() => setRemaining(seconds), [seconds]);
  return { remaining, start };
}
