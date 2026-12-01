import { useEffect, useRef } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';

const integer = (value) => String(Math.round(value));

export default function AnimatedNumber({ value, format = integer, fromZero = false }) {
  const reduced = useReducedMotion();
  const current = useMotionValue(fromZero ? 0 : value);
  const display = useTransform(current, format);
  const element = useRef(null);

  useEffect(() => {
    if (reduced) {
      current.set(value);
      return;
    }
    const start = () => animate(current, value, { duration: 0.75, ease: 'easeOut' });

    if (fromZero && 'IntersectionObserver' in window) {
      let animation;
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        animation = start();
      });
      observer.observe(element.current);
      return () => {
        observer.disconnect();
        animation?.stop();
      };
    }

    const animation = start();
    return () => animation.stop();
  }, [current, fromZero, reduced, value]);

  return <motion.span ref={element}>{display}</motion.span>;
}
