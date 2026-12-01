import Reveal from './Reveal';

const features = [
  ['Real-time updates', 'See new records as your team submits them.'],
  ['Role-based access', 'Give managers, clients, and workers the access they need.'],
  ['Receipt proof', 'Attach a receipt photo to an expense record.'],
  ['Project locking', 'Lock a project when it should stop accepting changes.'],
  ['24-hour edit window', 'Workers can correct their records within 24 hours.'],
  ['Per-project blocking', 'Block access to an individual project.'],
  ['Dark and light mode', 'Switch to the theme you prefer.'],
  ['Works on any device', 'Open your projects on desktop or mobile.'],
];

export default function Features() {
  return (
    <section id="features" className="landing-shell landing-section landing-split" aria-labelledby="landing-features-title">
      <Reveal><h2 id="landing-features-title">Features</h2></Reveal>
      <ul className="landing-editorial-grid landing-features">
        {features.map(([title, copy], index) => (
          <Reveal as="li" key={title} delay={(index % 2) * 0.08}>
            <h3>{title}</h3><p>{copy}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
