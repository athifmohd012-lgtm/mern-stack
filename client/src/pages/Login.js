import React, { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import './Auth.css';

const loginModes = {
  patient: {
    title: 'Patient login',
    subtitle: 'Book and manage your appointments',
    demo: 'Register a patient account, then sign in here.',
    next: '/dashboard',
  },
  doctor: {
    title: 'Doctor login',
    subtitle: 'View and update your appointment schedule',
    demo: 'Demo Doctor: priya@medibook.com / doctor123',
    next: '/doctor',
  },
  admin: {
    title: 'Admin login',
    subtitle: 'Manage doctors, patients, and all appointments',
    demo: 'Demo Admin: admin@clinic.com / admin123',
    next: '/admin',
  },
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { role = 'patient' } = useParams();
  const mode = useMemo(() => loginModes[role], [role]);
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!mode) return <Navigate to="/login/patient" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password, role);
      navigate(loginModes[user.role]?.next || '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-hero">
          <div className="hero-icon"><Icon name="heart" size={32} /></div>
          <h1>MediBook</h1>
          <p>Your trusted doctor appointment scheduling system. Book, manage, and track appointments effortlessly.</p>
          <div className="hero-features">
            <div className="hero-feat"><span><Icon name="check" size={13} /></span> Patient appointment booking</div>
            <div className="hero-feat"><span><Icon name="check" size={13} /></span> Doctor schedule access</div>
            <div className="hero-feat"><span><Icon name="check" size={13} /></span> Admin management tools</div>
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-card">
          <Link to="/" className="auth-back-link">
            <span>&larr;</span> Back to Home
          </Link>
          <div className="auth-card-header">
            <h2>{mode.title}</h2>
            <p>{mode.subtitle}</p>
          </div>

          <div className="role-tabs" aria-label="Choose login type">
            {Object.keys(loginModes).map(loginRole => (
              <Link
                key={loginRole}
                to={`/login/${loginRole}`}
                className={`role-tab ${role === loginRole ? 'active' : ''}`}
              >
                {loginRole}
              </Link>
            ))}
          </div>

          <div className="demo-creds">
            {mode.demo}
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email address</label>
              <input className="form-control" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input className="form-control" type="password" placeholder="Password"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Signing in...' : `Sign in as ${role}`}
            </button>
          </form>

          {role === 'patient' && (
            <p className="auth-footer">
              Don't have an account? <Link to="/register">Create one</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
