import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { signIn } from '../services/auth';
import AuthLayout from '../components/auth/AuthLayout';
import AuthField from '../components/auth/AuthField';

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
    <AuthLayout alternate={{ to: '/signup', label: 'Sign up' }} caption="Every expense. One clear view." hold={5.5}>
      <h1>Welcome back.</h1>
      <p className="auth-intro">Sign in to continue.</p>
      {error && <p className="auth-error" role="alert"><AlertCircle size={17} />{error}</p>}
      <form className="auth-form" onSubmit={handleSignIn}>
        <AuthField label="Email address" id="signin-email" name="email" type="email" autoComplete="email" required
          value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@company.com" />
        <AuthField label="Password" id="signin-password" name="password" autoComplete="current-password" required
          type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)}
          action={<a href="#" className="auth-inline">Forgot?</a>}
          trailing={<button type="button" className="auth-password-toggle" onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}</button>} />
        <button type="submit" className="auth-primary" disabled={loading}>
          {loading ? <><Loader2 className="auth-spinner" size={18} /> Signing in</> : <>Sign in <ArrowRight size={17} /></>}
        </button>
      </form>
      <p className="auth-switch">Don't have an account? <Link to="/signup" className="auth-inline">Create account</Link></p>
    </AuthLayout>
  );
}
