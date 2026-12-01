import Reveal from './Reveal';

const roles = [
  ['Manager', 'Create projects, share access codes, and track incoming and outgoing money as your team adds records.'],
  ['Client', 'Follow project payments and expenses live, with receipts attached to the records.'],
  ['Worker', 'Log project expenses, attach receipt photos, and correct your own records within 24 hours.'],
];

export default function Roles() {
  return (
    <section id="roles" className="landing-shell landing-section" aria-labelledby="landing-roles-title">
      <Reveal><h2 id="landing-roles-title">Three roles. One project.</h2></Reveal>
      <ul className="landing-editorial-grid landing-roles">
        {roles.map(([role, copy], index) => (
          <Reveal as="li" key={role} delay={index * 0.08}>
            <h3>{role}</h3><p>{copy}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
