import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) {
        throw new Error('Invalid credentials');
      }
      const data = await res.json();
      login(data);
      navigate('/home');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '60px auto' }} className="glass-card">
      <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>Login to City Hospital</h2>
      {error && <div style={{ background: 'var(--error)', color: 'white', padding: '10px', borderRadius: '6px', marginBottom: '16px' }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email Address</label>
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" required value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <button type="submit" className="btn" style={{ width: '100%', marginTop: '10px' }}>Sign In</button>
      </form>
      <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Link to="/forgot-password" style={{ color: 'var(--secondary)' }}>Forgot Password?</Link>
        <span>Don't have an account? <Link to="/register" style={{ color: 'var(--secondary)' }}>Register</Link></span>
      </div>
    </div>
  );
}
