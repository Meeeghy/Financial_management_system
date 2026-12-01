import { Ban, Clock, LockKeyhole, MonitorSmartphone, ReceiptText, RefreshCw, ShieldCheck, SunMoon } from 'lucide-react';
import Reveal from './Reveal';

const features = [
  [RefreshCw, 'Real-time updates', 'See new records as your team submits them.'],
  [ShieldCheck, 'Role-based access', 'Give managers, clients, and workers the access they need.'],
  [ReceiptText, 'Receipt proof', 'Attach a receipt photo to an expense record.'],
  [LockKeyhole, 'Project locking', 'Lock a project when it should stop accepting changes.'],
  [Clock, '24-hour edit window', 'Workers can correct their records within 24 hours.'],
  [Ban, 'Per-project blocking', 'Block access to an individual project.'],
  [SunMoon, 'Dark and light mode', 'Switch to the theme you prefer.'],
  [MonitorSmartphone, 'Works on any device', 'Open your projects on desktop or mobile.'],
];

export default function Features() {
  return (
    <section className="landing-shell landing-section">
      <Reveal className="landing-section-heading"><h2>Tools for keeping projects on budget</h2></Reveal>
      <div className="landing-card-grid landing-features">
        {features.map(([Icon, title, copy], index) => (
          <Reveal key={title} delay={(index % 4) * 0.065}>
            <article className={`landing-tile landing-tone-${['green', 'blue', 'orange'][index % 3]}`}>
              <span className="landing-icon"><Icon size={20} /></span>
              <h3>{title}</h3><p>{copy}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
