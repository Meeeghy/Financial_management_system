import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ChevronLeft, AlertCircle } from 'lucide-react';
import { signIn } from '../services/auth';
import ThemeToggle from '../components/ThemeToggle';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await signIn(email, password);
      setLoading(false);
      navigate(`/dashboard/${data.user.role}`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-[var(--text-primary)] flex flex-col relative overflow-hidden font-inter">
      {/* Navbar */}
      <nav className="relative z-20 flex items-center justify-between px-6 md:px-10 py-5">
        <Link to="/" className="flex items-center">
          <img src="/src/assets/logo.svg" alt="Finance Tracker" className="h-10 w-auto" style={{ overflow: 'visible', width: 'auto' }} />
        </Link>
        <ThemeToggle />
      </nav>

      {/* Premium background radial glow - Teal */}
      <div className="absolute w-[500px] h-[500px] bg-[#1aff9c]/20 rounded-full blur-[120px] -z-10 pointer-events-none top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4 relative z-10">
        {/* Back to home */}
        <Link
          to="/"
          className="absolute top-0 left-6 flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-sm transition-colors duration-200"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </Link>

        {/* Glassmorphism Card */}
        <div className="w-full max-w-md bg-[var(--bg-secondary)] backdrop-blur-xl border border-[var(--border-color)] rounded-3xl shadow-2xl p-8 md:p-10 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-3xl pointer-events-none"></div>
          
          <div className="relative z-10 text-center mb-10">
            <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-2" style={{ fontFamily: 'Syne, sans-serif' }}>
              Welcome back
            </h1>
            <p className="text-[var(--text-secondary)] text-sm">
              Sign in to continue
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-400 text-sm animate-shake">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSignIn} className="space-y-6 relative z-10">
            {/* Email Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-widest ml-1">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <Mail className="w-5 h-5 text-[var(--text-secondary)]" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 pl-12 pr-4 text-[var(--text-primary)] placeholder-[var(--text-secondary)]/50 outline-none focus:border-[var(--accent-green)]/50 focus:ring-1 focus:ring-[var(--accent-green)]/30 transition-all duration-300"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-widest">
                  Password
                </label>
                <a href="#" className="text-xs text-[var(--accent-green)] hover:underline">Forgot?</a>
              </div>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <Lock className="w-5 h-5 text-[var(--text-secondary)]" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 pl-12 pr-4 text-[var(--text-primary)] placeholder-[var(--text-secondary)]/50 outline-none focus:border-[var(--accent-green)]/50 focus:ring-1 focus:ring-[var(--accent-green)]/30 transition-all duration-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--accent-green)] text-background font-bold py-4 rounded-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-[var(--accent-green)]/20 hover:shadow-[var(--accent-green)]/40 flex items-center justify-center space-x-2 cursor-pointer"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-background/30 border-t-background rounded-full animate-spin"></div>
              ) : (
                <span>Sign In</span>
              )}
            </button>

            {/* Error Message */}
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          </form>

          <div className="text-center mt-10 relative z-10">
            <p className="text-[var(--text-secondary)] text-sm mb-4">
              Don't have an account?
            </p>
            <Link 
              to="/signup" 
              className="block w-full border border-[var(--accent-green)] text-[var(--accent-green)] font-semibold py-3 rounded-xl hover:bg-[var(--accent-green)]/5 transition-all duration-300"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>

      {/* Font Loader - Syne */}
      <link href="https://fonts.googleapis.com/css2?family=Syne:wght@700&display=swap" rel="stylesheet" />
    </div>
  );
}
