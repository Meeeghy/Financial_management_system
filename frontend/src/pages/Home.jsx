import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Logo from '../components/Logo'

const welcomeExpressions = [
  "Ready to take control of your finances? 💰",
  "Let's make every dollar count! 📊",
  "Your financial journey starts here! 🚀",
  "Smart money moves begin now! 💎",
  "Track smarter, grow faster! 📈",
  "Welcome back, money master! 🏆",
  "Time to level up your finances! ⚡",
  "Your wallet will thank you! 🎯",
]

function Home() {
  const [greeting, setGreeting] = useState('')
  const [welcomeMsg, setWelcomeMsg] = useState('')
  const [fadeIn, setFadeIn] = useState(false)

  useEffect(() => {
    // Time-based greeting
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Good Morning')
    else if (hour < 18) setGreeting('Good Afternoon')
    else setGreeting('Good Evening')

    // Random welcome expression
    const randomIndex = Math.floor(Math.random() * welcomeExpressions.length)
    setWelcomeMsg(welcomeExpressions[randomIndex])

    // Trigger entrance animation
    setTimeout(() => setFadeIn(true), 100)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 relative overflow-hidden">
      {/* Background glow effect */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />

      <div
        className={`flex flex-col items-center transition-all duration-1000 ease-out ${
          fadeIn ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        {/* Greeting badge */}
        <div className="mb-6 px-4 py-1.5 rounded-full border border-accent/20 bg-accent/5 text-accent text-sm font-medium tracking-wide">
          👋 {greeting}
        </div>

        {/* Logo */}
        <div className="mb-8">
          <Logo size={130} />
        </div>

        {/* App name */}
        <h1 className="text-5xl md:text-6xl font-bold mb-3 tracking-tight text-center">
          <span className="text-text-primary">Finance</span>
          <span className="text-accent"> Tracker</span>
        </h1>

        {/* Subtitle */}
        <p className="text-text-secondary text-sm uppercase tracking-[0.25em] mb-6 font-medium">
          Simple Tracking. Stronger Finances.
        </p>

        {/* Welcome expression */}
        <p className="text-text-secondary text-lg mb-10 max-w-md text-center leading-relaxed">
          {welcomeMsg}
        </p>

        {/* CTA buttons */}
        <div className="flex gap-4">
          <Link
            to="/about"
            className="px-8 py-3.5 bg-accent text-background font-semibold rounded-xl
                       hover:bg-accent-dim hover:shadow-[0_0_30px_rgba(26,255,156,0.3)]
                       transition-all duration-300 text-sm tracking-wide"
          >
            Get Started
          </Link>
          <Link
            to="/about"
            className="px-8 py-3.5 border border-accent/30 text-accent font-semibold rounded-xl
                       hover:border-accent hover:bg-accent/5
                       transition-all duration-300 text-sm tracking-wide"
          >
            Learn More
          </Link>
        </div>
      </div>

      {/* Bottom decorative line */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-24 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
    </div>
  )
}

export default Home
