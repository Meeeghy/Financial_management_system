const colors = ['green', 'blue', 'green', 'orange'];

export default function ParticleBackground() {
  return (
    <div className="landing-page-specks" aria-hidden="true">
      {Array.from({ length: 28 }, (_, index) => (
        <span key={index} style={{
          left: `${2 + (index * 37) % 96}%`,
          top: `${2 + index * 3.45}%`,
          '--speck-color': `var(--accent-${colors[index % colors.length]})`,
          '--speck-size': `${3 + index % 4}px`,
          '--speck-delay': `-${index * 2.7}s`,
          '--speck-drift': index % 2 ? '24px' : '-24px',
        }} />
      ))}
    </div>
  );
}
