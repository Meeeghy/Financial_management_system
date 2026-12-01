import { useRef } from 'react';
import { motion, useReducedMotion, useScroll } from 'framer-motion';
import { FolderPlus, KeyRound, ReceiptText, RefreshCw } from 'lucide-react';
import Reveal from './Reveal';

const steps = [
  [FolderPlus, 'Create a project', 'The manager creates a project and gets two access codes.'],
  [KeyRound, 'Share the codes', 'Workers and clients join with their own code.'],
  [ReceiptText, 'Submit expenses', 'Workers add records with a receipt photo in seconds.'],
  [RefreshCw, 'Everyone stays updated', 'Managers and clients see every record live.'],
];

export default function HowItWorks() {
  const list = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 85%', 'end 60%'] });

  return (
    <section id="how-it-works" className="landing-band">
      <div className="landing-shell landing-section landing-how">
        <Reveal><h2>How it works</h2><p>From creating a project to seeing the first receipt.</p></Reveal>
        <ol className="landing-steps" ref={list}>
          <li className="landing-step-track" aria-hidden="true"><motion.span style={{ scaleY: reduced ? 1 : scrollYProgress }} /></li>
          {steps.map(([Icon, title, copy]) => (
            <Reveal as="li" key={title} className="landing-step">
              <span className="landing-icon"><Icon size={20} /></span>
              <div><h3>{title}</h3><p>{copy}</p></div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
