import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';
import logo from '../assets/logo.svg';
import Hero from '../components/landing/Hero';
import LiveDemoSection from '../components/landing/LiveDemoSection';
import ParticleBackground from '../components/landing/ParticleBackground';
import StatsStrip from '../components/landing/StatsStrip';
import ProblemSection from '../components/landing/ProblemSection';
import HowItWorks from '../components/landing/HowItWorks';
import Features from '../components/landing/Features';
import Roles from '../components/landing/Roles';
import FinalCTA from '../components/landing/FinalCTA';
import Footer from '../components/landing/Footer';
import '../components/landing/landing.css';

export default function LandingPage() {
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(() => window.scrollY > 12);
  useMotionValueEvent(scrollY, 'change', (value) => setScrolled(value > 12));

  return (
    <MotionConfig reducedMotion="user">
      <div className="landing">
        <header className={`landing-header${scrolled ? ' is-scrolled' : ''}`}>
          <motion.div className="landing-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
          <nav className="landing-shell landing-nav" aria-label="Main navigation">
            <Link to="/"><img src={logo} alt="Finance Tracker" /></Link>
            <div className="landing-nav-actions">
              <Link to="/signin" className="landing-button">Sign In</Link>
              <div className="landing-theme"><ThemeToggle /></div>
              <Link to="/signup" className="landing-button is-primary">Sign Up</Link>
            </div>
          </nav>
        </header>
        <main>
          <Hero />
          <div className="landing-after-hero">
            <ParticleBackground />
            <LiveDemoSection />
            <StatsStrip />
            <ProblemSection />
            <HowItWorks />
            <Features />
            <Roles />
            <FinalCTA />
          </div>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
