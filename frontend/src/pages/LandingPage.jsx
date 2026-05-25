import { Link } from 'react-router-dom'
import { ArrowRight, Play, User, Eye, Wrench } from 'lucide-react'

/* ───── role cards data ───── */

const roles = [
  {
    title: 'Manager',
    description: 'Oversee budgets, approve expenses, and monitor team spending in real time.',
    icon: User,
    color: '#1aff9c',       // teal
    bgGlow: 'rgba(26,255,156,0.08)',
    borderColor: 'rgba(26,255,156,0.18)',
  },
  {
    title: 'Client',
    description: 'View invoices, track payments, and access detailed financial reports instantly.',
    icon: Eye,
    color: '#3b82f6',       // blue
    bgGlow: 'rgba(59,130,246,0.08)',
    borderColor: 'rgba(59,130,246,0.18)',
  },
  {
    title: 'Worker',
    description: 'Log expenses, upload receipts, and submit reimbursement requests with ease.',
    icon: Wrench,
    color: '#f59e0b',       // amber
    bgGlow: 'rgba(245,158,11,0.08)',
    borderColor: 'rgba(245,158,11,0.18)',
  },
]

/* ───── main component ───── */

function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex flex-col relative overflow-hidden">

      {/* ── ambient background glows ── */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-[#1aff9c]/[0.04] blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[#3b82f6]/[0.03] blur-[120px]" />
      </div>

      {/* ═══════════ NAVBAR ═══════════ */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-10 py-5">
        {/* Logo */}
        <Link to="/" className="flex items-center group">
          <img src="/src/assets/logo.svg" alt="Finance Tracker" className="h-10 w-auto" style={{ overflow: 'visible', width: 'auto' }} />
        </Link>

        {/* Auth Buttons */}
        <div className="flex items-center gap-4">
          <Link
            to="/signin"
            className="px-6 py-2 rounded-full border border-[#1aff9c] text-[#1aff9c] text-sm font-medium
                       hover:bg-[#1aff9c]/10 transition-all duration-300 backdrop-blur-sm"
          >
            Sign In
          </Link>
          <Link
            to="/signup"
            className="px-6 py-2 rounded-full bg-[#1aff9c] text-[#06200f] text-sm font-bold
                       hover:bg-[#15cc7d] hover:shadow-[0_0_20px_rgba(26,255,156,0.4)] transition-all duration-300"
          >
            Sign Up
          </Link>
        </div>
      </nav>

      {/* ═══════════ HERO SECTION ═══════════ */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center pb-8">

        {/* Heading */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight max-w-3xl mb-6">
          Simple Tracking{' '}
          <br className="hidden sm:block" />
          with Stronger{' '}
          <span className="text-[#1aff9c] relative">
            Finances
            <span className="absolute -bottom-1 left-0 w-full h-[3px] rounded-full bg-gradient-to-r from-[#1aff9c]/60 to-transparent" />
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-[#8888a0] text-base sm:text-lg md:text-xl max-w-xl mb-10 leading-relaxed">
          Track incoming &amp; outgoing money, upload receipts, and get instant
          AI&nbsp;financial insights — all in one place.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-16 sm:mb-20">
          {/* Primary */}
          <Link
            to="/signin"
            className="group flex items-center gap-2.5 px-8 py-4 rounded-2xl font-semibold text-[#0a0a0f] text-sm
                       bg-gradient-to-r from-[#1aff9c] to-[#0ee080]
                       shadow-[0_0_30px_rgba(26,255,156,0.25),inset_0_1px_0_rgba(255,255,255,0.2)]
                       hover:shadow-[0_0_50px_rgba(26,255,156,0.4)]
                       hover:scale-[1.03] active:scale-[0.98]
                       transition-all duration-300"
          >
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5" />
            Get Started
          </Link>

          {/* Ghost */}
          <button
            className="group flex items-center gap-2.5 px-8 py-4 rounded-2xl font-semibold text-white/80 text-sm
                       border border-white/10 bg-white/[0.03]
                       hover:bg-white/[0.06] hover:border-white/20 hover:text-white
                       transition-all duration-300"
          >
            <Play className="w-4 h-4 text-[#1aff9c] transition-transform group-hover:scale-110" />
            See How It Works
          </button>
        </div>

        {/* ═══════════ ROLE CARDS ═══════════ */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5 w-full max-w-3xl">
          {roles.map((role) => {
            const Icon = role.icon
            return (
              <div
                key={role.title}
                className="group relative rounded-2xl p-5 md:p-6 text-left
                           border transition-all duration-500
                           hover:scale-[1.03] hover:-translate-y-1 cursor-default"
                style={{
                  background: role.bgGlow,
                  borderColor: role.borderColor,
                }}
              >
                {/* Hover glow */}
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at 50% 0%, ${role.color}15, transparent 70%)`,
                  }}
                />

                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${role.color}15` }}
                >
                  <Icon className="w-5 h-5" style={{ color: role.color }} />
                </div>

                <h3 className="text-base font-bold mb-1.5 tracking-tight" style={{ color: role.color }}>
                  {role.title}
                </h3>
                <p className="text-[#8888a0] text-sm leading-relaxed">
                  {role.description}
                </p>
              </div>
            )
          })}
        </div>
      </main>

      {/* ── bottom decorative accent ── */}
      <div className="relative z-10 flex justify-center pb-6">
        <div className="w-32 h-px bg-gradient-to-r from-transparent via-[#1aff9c]/30 to-transparent" />
      </div>
    </div>
  )
}

export default LandingPage
