import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  className?: string;
  suffix?: string;
  prefix?: string;
  decimals?: number;
}

export default function AnimatedNumber({
  value,
  duration = 400,
  className = '',
  suffix = '',
  prefix = '',
  decimals = 0,
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(value);
  const [flash, setFlash] = useState(false);
  const prevValue = useRef(value);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (prevValue.current === value) return;

    const from = prevValue.current;
    const to = value;
    const diff = to - from;
    const startTime = performance.now();

    // Trigger flash
    setFlash(true);
    const flashTimer = setTimeout(() => setFlash(false), 600);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + diff * eased;

      setDisplay(current);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setDisplay(to);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    prevValue.current = value;

    return () => {
      cancelAnimationFrame(rafRef.current);
      clearTimeout(flashTimer);
    };
  }, [value, duration]);

  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString();

  return (
    <span className={`${className} ${flash ? 'animate-stat-flash' : ''}`}>
      {prefix}{formatted}{suffix}
    </span>
  );
}
