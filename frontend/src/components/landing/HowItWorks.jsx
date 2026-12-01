import Reveal from './Reveal';

const steps = [
  ['Create a project', 'The manager creates a project and gets two access codes.'],
  ['Share the codes', 'Workers and clients join with their own code.'],
  ['Submit expenses', 'Workers add records with a receipt photo in seconds.'],
  ['Everyone stays updated', 'Managers and clients see every record live.'],
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="landing-shell landing-section" aria-labelledby="landing-how-title">
      <Reveal><h2 id="landing-how-title">How it works</h2></Reveal>
      <ol className="landing-editorial-grid landing-steps">
        {steps.map(([title, copy], index) => (
          <Reveal as="li" key={title} delay={(index % 2) * 0.08}>
            <span className="landing-step-number" aria-hidden="true">0{index + 1}</span>
            <h3>{title}</h3>
            <p>{copy}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
