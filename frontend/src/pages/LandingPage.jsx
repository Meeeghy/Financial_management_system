import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';
import Logo from '../components/Logo';
import Marquee from '../components/landing/Marquee';
import Hero from '../components/landing/Hero';
import ProblemSection from '../components/landing/ProblemSection';
import HowItWorks from '../components/landing/HowItWorks';
import Features from '../components/landing/Features';
import Roles from '../components/landing/Roles';
import LiveDemoSection from '../components/landing/LiveDemoSection';
import FinalCTA from '../components/landing/FinalCTA';
import Footer from '../components/landing/Footer';
import ParticleBackground from '../components/landing/ParticleBackground';
import '../styles/dala-theme.css';
import '../components/landing/landing.css';

export default function LandingPage() {
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(() => window.scrollY > 12);
  useMotionValueEvent(scrollY, 'change', (value) => setScrolled(value > 12));

  return (
    <MotionConfig reducedMotion="user">
      <div className="landing landing-theme dala-theme">
        <header className={`landing-header${scrolled ? ' is-scrolled' : ''}`}>
          <motion.div className="landing-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
          <nav className="landing-shell landing-nav" aria-label="Main navigation">
            <Link to="/" className="landing-logo"><Logo wordmark className="landing-wordmark" /></Link>
            <div className="landing-section-links">
              <a href="#how-it-works">How it works</a>
              <a href="#features">Features</a>
              <a href="#roles">Roles</a>
            </div>
            <div className="landing-nav-actions">
              <Link to="/signin" className="landing-ghost">Sign In</Link>
              <div className="landing-theme-control"><ThemeToggle /></div>
              <Link to="/signup" className="landing-pill">Sign Up</Link>
            </div>
          </nav>
        </header>
        <main>
          <Hero />
          <Marquee />
          <div className="landing-after-hero">
            <ParticleBackground />
            <ProblemSection />
            <HowItWorks />
            <Features />
            <Roles />
            <LiveDemoSection />
            <FinalCTA />
          </div>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
