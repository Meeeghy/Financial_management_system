import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, HardHat } from 'lucide-react';
import AnimatedNumber from './AnimatedNumber';

const initialRecords = [
  { id: -1, label: 'Site materials', amount: -320 },
  { id: -2, label: 'Milestone payment', amount: 2400 },
  { id: -3, label: 'Tool rental', amount: -180 },
];
const sampleRecords = [
  { label: 'Progress payment', amount: 1250 },
  { label: 'Concrete delivery', amount: -480 },
  { label: 'Client deposit', amount: 900 },
  { label: 'Equipment rental', amount: -240 },
  { label: 'Materials delivery', amount: -160 },
];
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const formatMoney = (value) => dollars.format(Math.round(value));

export default function LiveDemoCard() {
  const card = useRef(null);
  const inView = useInView(card);
  const reduced = useReducedMotion();
  const [demo, setDemo] = useState({ incoming: 12400, outgoing: 3860, records: initialRecords, index: 0 });

  useEffect(() => {
    if (!inView || reduced) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setDemo(({ incoming, outgoing, records, index }) => {
        const sample = sampleRecords[index % sampleRecords.length];
        return {
          incoming: incoming + Math.max(sample.amount, 0),
          outgoing: outgoing + Math.max(-sample.amount, 0),
          records: [{ ...sample, id: index }, ...records.slice(0, 2)],
          index: index + 1,
        };
      });
    }, 4000);
    return () => window.clearInterval(timer);
  }, [inView, reduced]);

  return (
    <article className={`landing-demo${inView ? ' is-visible' : ''}`} ref={card} aria-labelledby="landing-demo-title">
      <header className="landing-demo-header">
        <span className="landing-icon"><HardHat size={20} /></span>
        <div><p>Manager dashboard</p><h2 id="landing-demo-title">Riverside Renovation</h2></div>
        <span className="landing-demo-tag">Sample data</span>
      </header>
      <div className="landing-demo-balance">
        <span>Net Balance</span>
        <strong><AnimatedNumber value={demo.incoming - demo.outgoing} format={formatMoney} /></strong>
      </div>
      <dl className="landing-demo-totals">
        <div><dt><ArrowDownLeft size={15} /> Incoming</dt><dd><AnimatedNumber value={demo.incoming} format={formatMoney} /></dd></div>
        <div><dt><ArrowUpRight size={15} /> Outgoing</dt><dd><AnimatedNumber value={demo.outgoing} format={formatMoney} /></dd></div>
      </dl>
      <p className="landing-demo-caption">Recent records</p>
      <ul className="landing-demo-records">
        <AnimatePresence initial={false} mode="popLayout">
          {demo.records.map(({ id, label, amount }, index) => (
            <motion.li key={id} layout="position" initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              {amount > 0 ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}
              <span>{label}</span>
              {id >= 0 && index === 0 && <small>NEW</small>}
              <strong>{amount > 0 ? '+' : ''}{formatMoney(amount)}</strong>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </article>
  );
}
