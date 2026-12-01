import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Reveal from './Reveal';

export default function FinalCTA() {
  return (
    <section className="landing-shell landing-section landing-final" aria-labelledby="landing-final-title">
      <Reveal><h2 id="landing-final-title">Take control of your project finances.</h2></Reveal>
      <Reveal delay={0.08}><Link className="landing-pill" to="/signup">Create your account <ArrowRight size={16} /></Link></Reveal>
    </section>
  );
}
