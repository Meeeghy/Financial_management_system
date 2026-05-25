import { Link } from 'react-router-dom'
import Logo from '../components/Logo'

function About() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="flex flex-col items-center max-w-lg">
        {/* Small logo */}
        <div className="mb-6">
          <Logo size={70} />
        </div>

        <h1 className="text-4xl font-bold mb-3 tracking-tight text-center">
          About <span className="text-accent">Finance Tracker</span>
        </h1>

        <p className="text-text-secondary text-sm uppercase tracking-[0.25em] mb-8 font-medium">
          Simple Tracking. Stronger Finances.
        </p>

        <p className="text-text-secondary text-lg mb-10 text-center leading-relaxed">
          Finance Tracker helps you take control of your money. Track your income,
          expenses, and savings — all in one beautiful dashboard. Built with
          React, Vite, and Tailwind CSS.
        </p>

        <Link
          to="/"
          className="px-8 py-3.5 border border-accent/30 text-accent font-semibold rounded-xl
                     hover:border-accent hover:bg-accent/5
                     transition-all duration-300 text-sm tracking-wide"
        >
          ← Back Home
        </Link>
      </div>
    </div>
  )
}

export default About
