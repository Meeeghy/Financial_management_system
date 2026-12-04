import { Link } from 'react-router-dom';
import Logo from '../Logo';

export default function Footer() {
  return (
    <footer className="landing-footer">
      <div className="landing-shell">
        <Link to="/"><Logo wordmark className="landing-wordmark" /></Link>
        <p>FinanceTracker 2026</p>
        <nav aria-label="Footer navigation"><Link to="/signin">Sign In</Link><Link to="/signup">Sign Up</Link></nav>
      </div>
    </footer>
  );
}
