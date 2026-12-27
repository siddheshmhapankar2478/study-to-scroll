import { useEffect, useState } from 'react';

// Returns the whole seconds left until endsAt (a phone time in milliseconds),
// updated every second and never below 0. Returns undefined when endsAt is not set.
export default function useCountdown(endsAt: number | undefined) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (endsAt === undefined) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [endsAt]);

  return endsAt === undefined ? undefined : Math.max(0, Math.ceil((endsAt - now) / 1000));
}
