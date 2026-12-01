import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Check, MessageCircle, ReceiptText } from 'lucide-react';
import { useRef } from 'react';
import Reveal from './Reveal';

const messages = ['Can you resend the receipt?', 'I paid for the site materials.', 'Is the payment in the total?'];
const records = [['Materials', 'Receipt attached'], ['Tool rental', 'Receipt attached'], ['Client payment', 'Recorded']];

export default function ProblemSection() {
  const visual = useRef(null);
  const visible = useInView(visual, { once: true, amount: 0.42 });
  const reduced = useReducedMotion();
  const bubbles = [
    { x: '-7%', y: -76, rotate: -5 },
    { x: '8%', y: -3, rotate: 4 },
    { x: '-5%', y: 76, rotate: -3 },
  ];

  return (
    <section className="landing-shell landing-section landing-problem">
      <Reveal>
        <h2>Stop chasing expenses in chat messages</h2>
        <p>Receipts buried in conversations. Totals copied into spreadsheets. Clients asking for updates again and again. There is a better way.</p>
      </Reveal>
      <div className="landing-problem-visual" ref={visual} aria-hidden="true">
        {!reduced && messages.map((message, index) => (
          <motion.div key={message} className="landing-message"
            initial={{ ...bubbles[index], opacity: 1 }}
            animate={visible ? { x: 0, y: [bubbles[index].y, bubbles[index].y - 7, 0], rotate: 0, opacity: [1, 1, 0] } : bubbles[index]}
            transition={{ duration: 0.95, delay: 0.14 + index * 0.08, times: [0, 0.35, 1], ease: 'easeInOut' }}>
            <MessageCircle size={17} />{message}
          </motion.div>
        ))}
        <motion.div className="landing-record-table"
          initial={reduced ? false : { opacity: 0, scale: 0.96 }}
          animate={visible || reduced ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: reduced ? 0 : 0.48, delay: reduced ? 0 : 0.9 }}>
          <div><ReceiptText size={18} /><strong>Project records</strong></div>
          <table><tbody>{records.map(([record, status]) => (
            <tr key={record}><th scope="row">{record}</th><td><Check size={14} />{status}</td></tr>
          ))}</tbody></table>
        </motion.div>
      </div>
    </section>
  );
}
