import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #0f766e, #0f172a)',
      padding: '14px 32px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      color: 'white',
      boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '22px' }}>🏥</span>
        <Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '18px', fontWeight: 800, letterSpacing: '-0.3px' }}>
          City Hospital
        </Link>
      </div>
      <div>
        {user ? (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <Link to="/home" style={{ color: 'rgba(255,255,255,0.85)', textDecoration: 'none', fontSize: '14px', fontWeight: 500, padding: '6px 12px', borderRadius: '6px', transition: 'background 0.2s' }}
              onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.12)'}
              onMouseLeave={e => e.target.style.background = 'transparent'}
            >🏠 Home</Link>
            <Link to={user.role === 'DOCTOR' ? '/doctor-dash' : '/patient-dash'}
              style={{ color: 'rgba(255,255,255,0.85)', textDecoration: 'none', fontSize: '14px', fontWeight: 500, padding: '6px 12px', borderRadius: '6px', transition: 'background 0.2s' }}
              onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.12)'}
              onMouseLeave={e => e.target.style.background = 'transparent'}
            >{user.role === 'DOCTOR' ? '🩺 My Dashboard' : '📋 My Dashboard'}</Link>
            <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.2)', margin: '0 4px' }} />
            <span style={{ fontSize: '13px', opacity: 0.75 }}>{user.name} <span style={{ background: 'rgba(255,255,255,0.15)', padding: '1px 6px', borderRadius: '10px', fontSize: '11px' }}>{user.role}</span></span>
            <button onClick={handleLogout} style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 500, transition: 'background 0.2s' }}
              onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.25)'}
              onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.15)'}
            >Sign Out</button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link to="/login" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>Login</Link>
            <Link to="/register" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
