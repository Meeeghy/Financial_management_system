import LiveDemoCard from './LiveDemoCard';
import Reveal from './Reveal';

export default function LiveDemoSection() {
  return (
    <section className="landing-shell landing-section landing-live" aria-labelledby="landing-live-title">
      <Reveal className="landing-live-copy">
        <h2 id="landing-live-title">See it live</h2>
        <p>Watch a worker's record appear on the manager's dashboard.</p>
      </Reveal>
      <LiveDemoCard />
    </section>
  );
}
