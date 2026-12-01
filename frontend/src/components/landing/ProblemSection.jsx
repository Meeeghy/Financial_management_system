import Reveal from './Reveal';

export default function ProblemSection() {
  return (
    <section className="landing-shell landing-section landing-split" aria-labelledby="landing-problem">
      <Reveal><h2 id="landing-problem">Your expenses live in chat messages.</h2></Reveal>
      <Reveal delay={0.10}><p>Receipts buried in conversations. Totals copied into spreadsheets. Clients asking for updates again and again.</p></Reveal>
    </section>
  );
}
