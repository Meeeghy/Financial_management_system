import { ArrowDown, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import FinanceNetwork from './FinanceNetwork';
import Reveal from './Reveal';

export default function Hero() {
  return (
    <section className="landing-hero">
      <div className="landing-shell landing-hero-layout">
        <div>
          <Reveal><p className="landing-kicker">Stop chasing receipts. Start tracking money.</p></Reveal>
          <Reveal delay={0.06}>
            <h1>Simple Tracking with Stronger <em>Finances</em></h1>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="landing-hero-copy">Track incoming and outgoing money, upload receipts, and keep managers, clients and workers on the same page, in real time.</p>
            <div className="landing-actions">
              <Link to="/signin" className="landing-pill">Get Started <ArrowRight size={16} /></Link>
              <a href="#how-it-works" className="landing-ghost">See how it works <ArrowDown size={16} /></a>
            </div>
          </Reveal>
        </div>
        <FinanceNetwork />
      </div>
    </section>
  );
}
