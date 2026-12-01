import { Eye, User, Wrench } from 'lucide-react';
import Reveal from './Reveal';

const roles = [
  [User, 'Manager', 'green', 'Oversee budgets, approve expenses, and monitor team spending in real time.', 'Create projects and share access codes.'],
  [Eye, 'Client', 'blue', 'View invoices, track payments, and access detailed financial reports instantly.', 'Follow project records as your team adds them.'],
  [Wrench, 'Worker', 'orange', 'Log expenses, upload receipts, and submit reimbursement requests with ease.', 'Correct your own records within 24 hours.'],
];

export default function Roles() {
  return (
    <section className="landing-band">
      <div className="landing-shell landing-section">
        <Reveal className="landing-section-heading"><h2>Three roles. One project.</h2></Reveal>
        <div className="landing-card-grid landing-roles">
          {roles.map(([Icon, title, tone, description, extra], index) => (
            <Reveal key={title} delay={index * 0.09}>
              <article className={`landing-tile landing-tone-${tone}`}>
                <span className="landing-icon"><Icon size={22} /></span>
                <h3>{title}</h3><p>{description}</p><p className="landing-role-extra">{extra}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
