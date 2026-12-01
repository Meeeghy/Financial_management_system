import { Clock, MonitorSmartphone, Radio, Users } from 'lucide-react';
import AnimatedNumber from './AnimatedNumber';

export default function StatsStrip() {
  return (
    <section className="landing-stats" aria-label="FinanceTracker at a glance">
      <ul className="landing-shell">
        <li><Users /><span><strong><AnimatedNumber value={3} fromZero /></strong> user roles</span></li>
        <li><Clock /><span><strong><AnimatedNumber value={24} fromZero />h</strong> worker edit window</span></li>
        <li><Radio /><span>Real-time updates</span></li>
        <li><MonitorSmartphone /><span>Desktop and mobile</span></li>
      </ul>
    </section>
  );
}
