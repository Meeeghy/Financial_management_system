import { motion, useReducedMotion } from 'framer-motion';

export default function Reveal({ as = 'div', delay = 0, children, ...props }) {
  const reduced = useReducedMotion();
  const Component = motion[as];
  return (
    <Component
      initial={reduced ? false : { opacity: 0, y: 18, filter: 'blur(3px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.12 }}
      transition={reduced ? { duration: 0 } : { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    >
      {children}
    </Component>
  );
}
