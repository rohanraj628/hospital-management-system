import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'PATIENT', mobileNumber: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setMessage('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.text();
      if (!res.ok) throw new Error(data);
      setMessage(data);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: '450px', margin: '40px auto' }} className="glass-card">
      <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>Create an Account</h2>
      {error && <div style={{ background: 'var(--error)', color: 'white', padding: '10px', borderRadius: '6px', marginBottom: '16px' }}>{error}</div>}
      {message && <div style={{ background: 'var(--success)', color: 'white', padding: '10px', borderRadius: '6px', marginBottom: '16px' }}>{message}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Name</label>
          <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
        </div>
        <div className="form-group">
          <label>Email Address</label>
          <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
        </div>
        <div className="form-group">
          <label>Mobile Number</label>
          <input required type="tel" value={formData.mobileNumber} onChange={e => setFormData({...formData, mobileNumber: e.target.value})} />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
        </div>
        <div className="form-group">
          <label>Role</label>
          <select style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '6px', border: '1px solid #cbd5e1' }} value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
            <option value="PATIENT">Patient</option>
            <option value="DOCTOR">Doctor</option>
          </select>
        </div>
        <button type="submit" className="btn" style={{ width: '100%', marginTop: '10px' }}>Register</button>
      </form>
      <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px' }}>
        <span>Already have an account? <Link to="/login" style={{ color: 'var(--secondary)' }}>Login</Link></span>
      </div>
    </div>
  );
}
