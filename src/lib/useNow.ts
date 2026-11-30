import { useEffect, useState } from 'react';

// Hora actual que se refresca cada `ms` (o nunca, si ms es null)
export function useNow(ms: number | null) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    setNow(Date.now());
    if (ms == null) return;
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
