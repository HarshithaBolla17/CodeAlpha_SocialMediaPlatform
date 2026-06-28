import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LogoMark from '../components/LogoMark';

const Register = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register({
        ...form,
        username: form.username.trim().toLowerCase().replace(/\s+/g, ''),
        email: form.email.trim(),
      });
      navigate('/');
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-logo">
          <LogoMark size={40} />
          <h1>LoopSpace</h1>
        </div>
        <p className="auth-tagline">Join the loop. Create your account.</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <input className="input" name="name" placeholder="Full name" value={form.name} onChange={handleChange} required autoFocus />
          <input className="input" name="username" placeholder="Username" value={form.username} onChange={handleChange} required minLength={3} />
          <input className="input" name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
          <input
            className="input"
            name="password"
            type="password"
            placeholder="Password (min. 6 characters)"
            value={form.password}
            onChange={handleChange}
            required
            minLength={6}
          />
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
