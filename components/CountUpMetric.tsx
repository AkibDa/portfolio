import React, { useEffect, useRef, useState } from 'react';

interface CountUpMetricProps {
  value: string;
  className?: string;
}

/**
 * Counts up once when scrolled into view and finishes on the exact input string.
 * Immediately renders the exact final value under prefers-reduced-motion.
 */
const CountUpMetric: React.FC<CountUpMetricProps> = ({ value, className }) => {
  const match = value.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
  const prefix = match?.[1] ?? '';
  const numStr = match?.[2] ?? '';
  const suffix = match?.[3] ?? '';
  const target = parseFloat(numStr);
  const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;

  const [display, setDisplay] = useState<string>(value);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!match || Number.isNaN(target)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasAnimatedRef.current) return;
        hasAnimatedRef.current = true;
        observer.disconnect();

        const duration = 680;
        const start = performance.now();

        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const current = target * eased;
          if (t >= 1) {
            setDisplay(value);
          } else {
            setDisplay(`${prefix}${current.toFixed(decimals)}${suffix}`);
            requestAnimationFrame(tick);
          }
        };

        requestAnimationFrame(tick);
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, target, prefix, suffix, decimals, match]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
};

export default CountUpMetric;
