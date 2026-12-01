const facts = ['Real-time updates', 'Role-based access', 'Receipt proof', '24h edit window', 'Desktop and mobile'];

export default function Marquee() {
  return (
    <div className="landing-marquee">
      <div className="landing-marquee-track">
        {[0, 1, 2, 3].map((copy) => (
          <ul key={copy} aria-hidden={copy > 0 ? true : undefined}>
            {facts.map((fact) => <li key={fact}>{fact}</li>)}
          </ul>
        ))}
      </div>
    </div>
  );
}
