import { ArrowDown, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import FinanceParticles from './FinanceParticles';

const lines = ['Simple Tracking', 'with Stronger', 'Finances'];

export default function Hero() {
  return (
    <section className="landing-hero">
      <div className="landing-shell landing-hero-layout">
        <div>
          <p className="landing-badge"><span aria-hidden="true" />Built for construction and project teams</p>
          <h1 aria-label="Simple Tracking with Stronger Finances">
            {lines.map((line, row) => (
              <span className="landing-headline-line" key={line}>
                {line.split(' ').map((word, index) => (
                  <span key={word} className={`landing-word${row === 2 ? ' is-accent' : ''}`}
                    style={{ '--word-delay': `${(row * 2 + index) * 105}ms` }}>
                    {word}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="landing-hero-copy">Track incoming and outgoing money, upload receipts, and keep managers, clients and workers on the same page, in real time.</p>
          <div className="landing-actions">
            <Link to="/signin" className="landing-button is-primary landing-pulse">Get Started <ArrowRight size={17} /></Link>
            <a href="#how-it-works" className="landing-button">See How It Works <ArrowDown size={16} /></a>
          </div>
        </div>
        <FinanceParticles />
      </div>
    </section>
  );
}
