import { useRef } from 'react';
import { motion, useInView, useReducedMotion, useScroll } from 'framer-motion';
import { ArrowUp, Check, Eye, FolderPlus, KeyRound, ReceiptText, Sparkles, UserRound, Wrench } from 'lucide-react';
import Reveal from './Reveal';

const steps = [
  ['Create a project', 'The manager creates a project and gets two access codes.'],
  ['Share the codes', 'Workers and clients join with their own code.'],
  ['Submit expenses', 'Workers add records with a receipt photo in seconds.'],
  ['Everyone stays updated', 'Managers and clients see every record live.'],
];

function Code({ children, className = '' }) {
  return <span className={`landing-visual-code ${className}`}><KeyRound size={14} />{children}</span>;
}

function CreateProject() {
  return <div className="landing-project-visual">
    <div className="landing-preview-card"><FolderPlus size={27} /><strong>New project</strong><span>Riverside Renovation</span></div>
    <div className="landing-code-pair"><Code>CLI-XXXX</Code><Code>WRK-XXXX</Code></div>
    <Sparkles className="landing-visual-spark" size={25} />
  </div>;
}

function ShareCodes() {
  return <div className="landing-share-visual">
    <KeyRound className="landing-share-key" size={28} />
    <svg viewBox="0 0 300 150" fill="none">
      <path d="M149 27 Q85 40 47 115 M149 27 Q215 40 253 115" stroke="currentColor" strokeDasharray="3 6" />
    </svg>
    <Code className="landing-travel-worker">WRK-XXXX</Code><Code className="landing-travel-client">CLI-XXXX</Code>
    <div className="landing-share-worker"><Wrench size={24} /><Check size={12} /></div>
    <div className="landing-share-client"><Eye size={24} /><Check size={12} /></div>
  </div>;
}

function Receipt({ running }) {
  return <div className="landing-receipt-visual">
    <div className="landing-preview-card landing-phone">
      <ReceiptText size={23} /><strong>Receipt</strong>
      <span className="landing-scan" />
      <span className="landing-line" /><span className="landing-line is-short" />
      <strong className="landing-amount">
        <span>$</span>
        {running ? <span className="landing-amount-count"><span>0<br />24<br />68<br />105<br />128</span></span> : <span>128</span>}
      </strong>
    </div>
    <div className="landing-receipt-row"><Check size={14} /> Site materials</div>
    <ArrowUp className="landing-upload" size={28} />
  </div>;
}

function LiveScreens() {
  return <div className="landing-screen-visual">
    <div className="landing-preview-card"><UserRound size={20} /><strong>Manager</strong><span className="landing-line" /><span className="landing-new-row">Site materials</span></div>
    <span className="landing-live-ripple"><span />LIVE</span>
    <div className="landing-preview-card"><Eye size={20} /><strong>Client</strong><span className="landing-line" /><span className="landing-new-row">Site materials <b>NEW</b></span></div>
  </div>;
}

const visuals = [CreateProject, ShareCodes, Receipt, LiveScreens];

function Step({ index, title, copy }) {
  const visual = useRef(null);
  const inView = useInView(visual, { amount: 0.18 });
  const reduced = useReducedMotion();
  const Visual = visuals[index];

  return (
    <li className="landing-walkthrough-row">
      <Reveal className="landing-walkthrough-copy">
        <span className="landing-step-number" aria-hidden="true">0{index + 1}</span>
        <h3>{title}</h3><p>{copy}</p>
      </Reveal>
      <div className="landing-walkthrough-visual" ref={visual} data-playing={inView && !reduced} aria-hidden="true">
        <Visual running={!reduced} />
      </div>
    </li>
  );
}

export default function HowItWorks() {
  const timeline = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: timeline, offset: ['start 86%', 'end 52%'] });

  return (
    <section id="how-it-works" className="landing-shell landing-section" aria-labelledby="landing-how-title">
      <Reveal><h2 id="landing-how-title">How it works</h2></Reveal>
      <div className="landing-walkthrough" ref={timeline}>
        <motion.span className="landing-walkthrough-line" style={{ scaleY: reduced ? 1 : scrollYProgress }} aria-hidden="true" />
        <ol>{steps.map(([title, copy], index) => <Step key={title} index={index} title={title} copy={copy} />)}</ol>
      </div>
    </section>
  );
}
