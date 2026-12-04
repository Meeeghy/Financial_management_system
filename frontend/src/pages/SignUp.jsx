import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Check, ChevronLeft, Eye, Loader2, UserRound, Wrench, X } from 'lucide-react';
import { signUp } from '../services/auth';
import AuthLayout from '../components/auth/AuthLayout';
import AuthField from '../components/auth/AuthField';

const roles = [
  { id: 'manager', label: 'Manager', Icon: UserRound, shape: 'person', caption: 'Create projects and control every access.' },
  { id: 'client', label: 'Client', Icon: Eye, shape: 'eye', caption: 'Follow every payment in real time.' },
  { id: 'worker', label: 'Worker', Icon: Wrench, shape: 'wrench', caption: 'Submit expenses in seconds.' },
];
const shapes = ['coin', ...roles.map(({ shape }) => shape)];
const coinTokens = ['--lp-accent', '--lp-accent', '--lp-accent'];
const roleTokens = Object.fromEntries(roles.map(({ id }) => [id, [`--role-${id}`, `--role-${id}`, '--lp-accent']]));

export default function SignUp() {
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState(null);
  const [previewRole, setPreviewRole] = useState(null);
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

  const handleContinue = () => {
    if (selectedRole) {
      setError('');
      setPreviewRole(selectedRole);
      setStep(2);
    }
  };

  const handleBack = () => {
    setError('');
    setPreviewRole(null);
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


  const currentRole = roles.find(({ id }) => selectedRole === id);
  const preview = roles.find(({ id }) => previewRole === id);

  return (
    <AuthLayout alternate={{ to: '/signin', label: 'Sign in' }} role={selectedRole} shapes={shapes}
      shape={preview?.shape || 'coin'} colorTokens={preview ? roleTokens[preview.id] : coinTokens}
      caption={preview?.caption || 'Pick the role that fits your work.'}>
      {step === 1 ? (
        <>
          <h1>Create your <em>account.</em></h1>
          <p className="auth-intro">Choose your role to get started.</p>
          <div className="auth-roles" role="group" aria-label="Choose a role">
            {roles.map(({ id, label, Icon }) => (
              <button type="button" key={id} className="auth-role" data-role={id} aria-pressed={selectedRole === id}
                onClick={() => { setSelectedRole(id); setPreviewRole(id); }}>
                <span className="auth-role-icon" aria-hidden="true">
                  <Icon size={34} />
                  {selectedRole === id && <Check size={14} className="auth-role-check" />}
                </span>
                <span className="auth-role-name">{label}</span>
              </button>
            ))}
          </div>
          <button type="button" className="auth-primary" onClick={handleContinue} disabled={!selectedRole}>
            Continue <ArrowRight size={17} />
          </button>
        </>
      ) : (
        <>
          <button type="button" className="auth-step-back auth-ghost" onClick={handleBack}><ChevronLeft size={17} /> Change role</button>
          <h1 className="auth-role-heading"><currentRole.Icon size={30} aria-hidden="true" /> <span>{currentRole.label} <em>account</em></span></h1>
          <p className="auth-intro">Please fill in your details to join.</p>
          {error && <p className="auth-error" role="alert"><AlertCircle size={17} />{error}</p>}
          <form className="auth-form auth-form-grid" onSubmit={handleSubmit}>
            <AuthField id="signup-name" label="Full name" name="name" autoComplete="name" required
              value={formData.name} onChange={handleChange} placeholder="John Doe" />
            <AuthField id="signup-email" label="Email address" name="email" type="email" autoComplete="email" required
              value={formData.email} onChange={handleChange} placeholder="john@company.com" />
            <AuthField id="signup-password" label="Password" name="password" type="password" autoComplete="new-password" required
              value={formData.password} onChange={handleChange} onFocus={() => setPwFocused(true)} onBlur={() => setPwFocused(false)}
              aria-describedby={pwFocused ? 'signup-password-checks' : undefined}>
              {pwFocused && <ul className="auth-password-checks" id="signup-password-checks">
                {pwChecks.map(({ label, ok }) => <li key={label} data-valid={ok}>
                  {ok ? <Check size={13} aria-label="Met" /> : <X size={13} aria-label="Not met" />}{label}
                </li>)}
              </ul>}
            </AuthField>
            <AuthField id="signup-confirm" label="Confirm password" name="confirmPassword" type="password"
              autoComplete="new-password" required value={formData.confirmPassword} onChange={handleChange} />
            <button type="submit" className="auth-primary" disabled={loading}>
              {loading ? <><Loader2 className="auth-spinner" size={18} /> Creating account</> : <>Create account <ArrowRight size={17} /></>}
            </button>
          </form>
        </>
      )}
      <p className="auth-switch">Already have an account? <Link to="/signin" className="auth-inline">Sign in</Link></p>
    </AuthLayout>
  );
}
