import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, UserPlus, User, Eye, Wrench, ChevronLeft, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { signUp } from '../services/auth';
import ThemeToggle from '../components/ThemeToggle';

export default function SignUp() {
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pwFocused, setPwFocused] = useState(false);
  const navigate = useNavigate();

  const roles = [
    { id: 'manager', label: 'MANAGER', icon: User, color: '#1aff9c' },
    { id: 'client', label: 'CLIENT', icon: Eye, color: '#378ADD' },
    { id: 'worker', label: 'WORKER', icon: Wrench, color: '#EF9F27' },
  ];

  const currentRoleData = selectedRole ? roles.find(r => r.id === selectedRole) : null;
  
  // Dynamic Role Theme Color
  const roleColor = currentRoleData ? currentRoleData.color : '#333';
  const buttonTextColor = selectedRole === 'manager' ? '#06200f' : '#ffffff';

  const handleRoleSelect = (roleId) => setSelectedRole(roleId);

  const handleContinue = () => {
    if (selectedRole) {
      setError('');
      setStep(2);
    }
  };

  const handleBack = () => {
    setError('');
    setStep(1);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const pwChecks = [
    { label: 'At least 8 characters', ok: formData.password.length >= 8 },
    { label: 'One uppercase letter', ok: /[A-Z]/.test(formData.password) },
    { label: 'One number', ok: /[0-9]/.test(formData.password) },
    { label: 'One special character', ok: /[!@#$%^&*(),.?":{}|<> \-_]/.test(formData.password) },
  ];
  const pwValid = pwChecks.every(c => c.ok);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    if (!pwValid) {
      setError('Please meet all password requirements.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await signUp(formData.name, formData.email, formData.password, selectedRole);
      setLoading(false);
      navigate('/signin');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const CurrentRoleIcon = currentRoleData ? currentRoleData.icon : null;

  return (
    <div className="min-h-screen bg-background text-[var(--text-primary)] flex flex-col relative overflow-hidden font-inter">
      {/* Navbar */}
      <nav className="relative z-20 flex items-center justify-between px-6 md:px-10 py-5">
        <Link to="/" className="flex items-center">
          <img src="/src/assets/logo.svg" alt="Finance Tracker" className="h-10 w-auto" style={{ overflow: 'visible', width: 'auto' }} />
        </Link>
        <ThemeToggle />
      </nav>

      {/* Dynamic background radial glow */}
      <div 
        className="absolute w-[600px] h-[600px] rounded-full blur-[120px] -z-10 pointer-events-none transition-colors duration-700 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ backgroundColor: `${roleColor}15` }}
      ></div>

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

        <div className="w-full max-w-2xl bg-[var(--bg-secondary)] backdrop-blur-xl border border-[var(--border-color)] rounded-3xl shadow-2xl overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none"></div>

          {/* ── STEP 1: ROLE SELECTION ── */}
          <div className={`transition-all duration-500 transform ${step === 1 ? 'translate-x-0 opacity-100 p-8 md:p-12' : '-translate-x-full opacity-0 h-0 p-0 overflow-hidden'}`}>
            <div className="flex flex-col items-center mb-10">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 shadow-lg transition-all duration-500"
                style={{ 
                  backgroundColor: `${roleColor}25`,
                  color: roleColor,
                  boxShadow: `0 8px 24px ${roleColor}20`
                }}
              >
                <UserPlus className="w-6 h-6" />
              </div>
              <h1 className="text-4xl font-bold mb-2 text-center" style={{ fontFamily: 'Syne, sans-serif' }}>
                Create your account
              </h1>
              <p className="text-[var(--text-secondary)]">Choose your role to get started</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {roles.map((role) => {
                const RoleIcon = role.icon;
                const isSelected = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    onClick={() => handleRoleSelect(role.id)}
                    className={`flex flex-col items-center justify-center p-8 rounded-2xl border bg-[var(--input-bg)] transition-all duration-300 group cursor-pointer
                      ${isSelected ? 'scale-105' : 'border-[var(--border-color)] hover:border-[var(--text-secondary)]'}
                    `}
                    style={{
                      borderColor: isSelected ? role.color : '',
                      boxShadow: isSelected ? `0 0 25px ${role.color}30` : '',
                      color: isSelected ? role.color : ''
                    }}
                  >
                    <div className="mb-4">
                      <RoleIcon 
                        size={48} 
                        className="transition-colors duration-300"
                        style={{ color: isSelected ? role.color : 'var(--text-muted)' }} 
                      />
                    </div>
                    <span 
                      className="font-bold tracking-widest text-sm transition-colors duration-300"
                      style={{ color: isSelected ? role.color : 'var(--text-muted)' }}
                    >
                      {role.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleContinue}
              disabled={!selectedRole}
              className="w-full py-4 rounded-2xl font-bold transition-all duration-500 flex items-center justify-center space-x-2 cursor-pointer"
              style={{ 
                backgroundColor: roleColor,
                color: selectedRole ? buttonTextColor : 'rgba(255,255,255,0.2)',
                cursor: selectedRole ? 'pointer' : 'not-allowed',
                opacity: selectedRole ? 1 : 0.5,
                boxShadow: selectedRole ? `0 10px 30px ${roleColor}40` : ''
              }}
            >
              <span>Continue</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {/* ── STEP 2: FILL DETAILS ── */}
          <div className={`transition-all duration-500 transform ${step === 2 ? 'translate-x-0 opacity-100 p-8 md:p-12' : 'translate-x-full opacity-0 h-0 p-0 overflow-hidden'}`}>
            <div className="relative mb-10">
              <button 
                onClick={handleBack}
                className="absolute left-0 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-full transition-all cursor-pointer"
                style={{ color: roleColor }}
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="flex flex-col items-center">
                <div className="flex items-center space-x-3 mb-2">
                  {selectedRole && (
                    <>
                      <CurrentRoleIcon className="w-8 h-8" style={{ color: roleColor }} />
                      <h2 className="text-3xl font-bold capitalize" style={{ fontFamily: 'Syne, sans-serif', color: roleColor }}>
                        {selectedRole} account
                      </h2>
                    </>
                  )}
                </div>
                <p className="text-[var(--text-secondary)] text-sm">Please fill in your details to join</p>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-400 text-sm animate-shake">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="John Doe"
                    onChange={handleChange}
                    className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-xl py-3.5 px-4 text-[var(--text-primary)] outline-none transition-all focus:ring-1"
                    onFocus={(e) => {
                      e.target.style.borderColor = roleColor;
                      e.target.style.boxShadow = `0 0 0 4px ${roleColor}33`;
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'var(--border-color)';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="john@company.com"
                    onChange={handleChange}
                    className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-xl py-3.5 px-4 text-[var(--text-primary)] outline-none transition-all focus:ring-1"
                    onFocus={(e) => {
                      e.target.style.borderColor = roleColor;
                      e.target.style.boxShadow = `0 0 0 4px ${roleColor}33`;
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'var(--border-color)';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Password</label>
                  <input
                    type="password"
                    name="password"
                    required
                    placeholder="••••••••"
                    onChange={handleChange}
                    className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-xl py-3.5 px-4 text-[var(--text-primary)] outline-none transition-all focus:ring-1"
                    onFocus={(e) => {
                      setPwFocused(true);
                      e.target.style.borderColor = roleColor;
                      e.target.style.boxShadow = `0 0 0 4px ${roleColor}33`;
                    }}
                    onBlur={(e) => {
                      setPwFocused(false);
                      e.target.style.borderColor = 'var(--border-color)';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  {/* Password strength hints */}
                  {pwFocused && (
                    <div className="mt-2 p-3 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl space-y-1">
                      {pwChecks.map((c) => (
                        <div key={c.label} className="flex items-center gap-2 text-xs">
                          <span className="font-bold" style={{ color: c.ok ? '#1aff9c' : '#ff5555' }}>
                            {c.ok ? '✓' : '✗'}
                          </span>
                          <span style={{ color: c.ok ? '#1aff9c' : 'var(--text-muted)' }}>
                            {c.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    placeholder="••••••••"
                    onChange={handleChange}
                    className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-xl py-3.5 px-4 text-[var(--text-primary)] outline-none transition-all focus:ring-1"
                    onFocus={(e) => {
                      e.target.style.borderColor = roleColor;
                      e.target.style.boxShadow = `0 0 0 4px ${roleColor}33`;
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = 'var(--border-color)';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full font-bold py-4 rounded-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg mt-4 cursor-pointer"
                style={{ 
                  backgroundColor: roleColor,
                  color: selectedRole === 'manager' ? '#06200f' : '#ffffff',
                  boxShadow: `0 10px 30px ${roleColor}30`
                }}
              >
                Create account
              </button>
            </form>

            <div className="text-center mt-8">
              <p className="text-[var(--text-secondary)] text-sm">
                Already have an account?{' '}
                <Link 
                  to="/signin" 
                  className="font-semibold hover:underline"
                  style={{ color: roleColor }}
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Font Loader - Syne */}
      <link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap" rel="stylesheet" />
    </div>
  );
}
