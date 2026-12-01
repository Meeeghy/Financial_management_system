import { useRef } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { CheckCircle, CircleDollarSign, Clock, Eye, FolderPlus, Lock, Paperclip, ReceiptText, ShieldCheck, Sparkles, UserRound, Wrench } from 'lucide-react';
import Reveal from './Reveal';

const roles = [
  { title: 'Manager', key: 'manager', Icon: UserRound, chips: [[FolderPlus, 'Create projects'], [CheckCircle, 'Verify records'], [ShieldCheck, 'Control access']] },
  { title: 'Client', key: 'client', Icon: Eye, chips: [[Eye, 'View live records'], [ReceiptText, 'See receipts'], [Lock, 'Read only']] },
  { title: 'Worker', key: 'worker', Icon: Wrench, chips: [[ReceiptText, 'Submit expenses'], [Paperclip, 'Attach receipts'], [Clock, 'Edit for 24h']] },
];

function RoleCard({ role }) {
  const card = useRef(null);
  const visible = useInView(card);
  const reduced = useReducedMotion();

  function tilt(event) {
    if (reduced || event.pointerType !== 'mouse') return;
    const { left, top, width, height } = card.current.getBoundingClientRect();
    card.current.style.setProperty('--tilt-x', `${(0.5 - (event.clientY - top) / height) * 10}deg`);
    card.current.style.setProperty('--tilt-y', `${((event.clientX - left) / width - 0.5) * 10}deg`);
  }

  function reset() {
    card.current.style.removeProperty('--tilt-x');
    card.current.style.removeProperty('--tilt-y');
  }

  const { Icon } = role;
  return (
    <article className={`landing-role-card is-${role.key}`} ref={card} data-playing={visible} onPointerMove={tilt} onPointerLeave={reset}>
      <div className="landing-role-icon" aria-hidden="true">
        <Icon size={37} />
        {role.key === 'manager' && <span className="landing-orbit"><CircleDollarSign size={16} /><CircleDollarSign size={13} /></span>}
        {role.key === 'client' && <span className="landing-role-scan" />}
        {role.key === 'worker' && <Sparkles className="landing-role-sparks" size={20} />}
      </div>
      <h3>{role.title}</h3>
      <ul>{role.chips.map(([ChipIcon, title]) => <li key={title}><ChipIcon size={14} aria-hidden="true" />{title}</li>)}</ul>
    </article>
  );
}

export default function Roles() {
  return (
    <section id="roles" className="landing-shell landing-section" aria-labelledby="landing-roles-title">
      <Reveal><h2 id="landing-roles-title">Three roles. One project.</h2></Reveal>
      <ul className="landing-roles">
        {roles.map((role, index) => <Reveal as="li" key={role.key} delay={index * 0.09}><RoleCard role={role} /></Reveal>)}
      </ul>
    </section>
  );
}
