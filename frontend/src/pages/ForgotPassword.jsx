import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [mobileNumber, setMobileNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobileNumber })
      });
      const data = await res.text();
      if (!res.ok) throw new Error(data);
      setMsg(data);
      setStep(2);
    } catch(e) {
      setErr(e.message);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobileNumber, otp, newPassword })
      });
      const data = await res.text();
      if (!res.ok) throw new Error(data);
      setMsg(data);
      setTimeout(() => navigate('/login'), 2000);
    } catch(e) {
      setErr(e.message);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '60px auto' }} className="glass-card">
      <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>Reset Password</h2>
      {err && <div style={{ background: 'var(--error)', color: 'white', padding: '10px', borderRadius: '6px', marginBottom: '16px' }}>{err}</div>}
      {msg && <div style={{ background: 'var(--success)', color: 'white', padding: '10px', borderRadius: '6px', marginBottom: '16px' }}>{msg}</div>}
      
      {step === 1 ? (
        <form onSubmit={handleSendOtp}>
          <div className="form-group">
            <label>Mobile Number</label>
            <input type="tel" required value={mobileNumber} onChange={e => setMobileNumber(e.target.value)} />
          </div>
          <button type="submit" className="btn" style={{ width: '100%' }}>Send OTP via SMS</button>
        </form>
      ) : (
        <form onSubmit={handleReset}>
          <div className="form-group">
            <label>OTP Received</label>
            <input type="text" required value={otp} onChange={e => setOtp(e.target.value)} />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn" style={{ width: '100%' }}>Reset Password</button>
        </form>
      )}
      
      <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px' }}>
        <Link to="/login" style={{ color: 'var(--text-muted)' }}>Back to Login</Link>
      </div>
    </div>
  );
}
