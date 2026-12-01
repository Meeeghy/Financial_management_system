import FinanceNetwork from './FinanceNetwork';
import Reveal from './Reveal';

export default function ProblemSection() {
  return (
    <section className="landing-shell landing-section landing-split landing-problem" aria-labelledby="landing-problem">
      <Reveal>
        <p className="landing-kicker">The problem</p>
        <h2 id="landing-problem">Your expenses live in chat messages.</h2>
      </Reveal>
      <FinanceNetwork />
    </section>
  );
}
