import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Reveal from './Reveal';

export default function FinalCTA() {
  return (
    <section className="landing-shell landing-section landing-final">
      <Reveal>
        <h2>Ready to take control of your project finances?</h2>
        <p>Create your account and invite your team with a single code.</p>
        <div className="landing-actions">
          <Link className="landing-button is-primary" to="/signup">Sign Up <ArrowRight size={17} /></Link>
          <Link className="landing-button" to="/signin">Sign In</Link>
        </div>
      </Reveal>
    </section>
  );
}
