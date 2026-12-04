import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../Logo';
import ThemeToggle from '../ThemeToggle';
import ParticleBackground from '../landing/ParticleBackground';
import ParticleShape from '../shared/ParticleShape';
import '../../styles/dala-theme.css';
import './auth.css';

export default function AuthLayout({ children, alternate, role, shape, shapes, colorTokens, caption, hold }) {
  return (
    <div className="dala-theme auth-page" data-role={role}>
      <div className="auth-atmosphere" aria-hidden="true"><ParticleBackground /></div>
      <header className="auth-shell auth-nav">
        <Link to="/" aria-label="FinanceTracker home"><Logo wordmark className="auth-logo" /></Link>
        <div className="auth-nav-actions">
          <div className="auth-theme-control"><ThemeToggle /></div>
          <Link to={alternate.to} className="auth-ghost">{alternate.label}</Link>
        </div>
      </header>
      <main className="auth-shell auth-layout">
        <section className="auth-copy">
          <Link to="/" className="auth-back auth-ghost"><ChevronLeft size={17} /> Back</Link>
          {children}
        </section>
        <figure className="auth-visual">
          <ParticleShape className="auth-particles" section=".auth-visual" shape={shape} shapes={shapes}
            colorTokens={colorTokens} hold={hold} />
          <figcaption>{caption}</figcaption>
        </figure>
      </main>
    </div>
  );
}
