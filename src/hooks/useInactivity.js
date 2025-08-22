import { useEffect, useRef } from 'react';

export function useInactivity(timeoutMs, onTimeout, enabled = true) {
  const timerRef = useRef(null);
  const reset = () => {
    if (!enabled) return;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(onTimeout, timeoutMs);
  };
  useEffect(() => {
    if (!enabled) return;
    const events = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'];
    const handler = () => reset();
    events.forEach(ev => window.addEventListener(ev, handler, { passive: true }));
    reset();
    return () => {
      events.forEach(ev => window.removeEventListener(ev, handler));
      clearTimeout(timerRef.current);
    };
  }, [timeoutMs, onTimeout, enabled]);
  return { reset };
}
