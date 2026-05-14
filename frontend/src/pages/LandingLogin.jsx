import { useState, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';


/* ── Tiny icon SVGs ─────────────────────────────────────────── */
const Icon = {
  steth: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 28, height: 28 }}>
      <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
      <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
      <circle cx="20" cy="10" r="2" />
    </svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 28, height: 28 }}>
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  phone: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 28, height: 28 }}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  heart:  '❤️', lab: '🧪', tooth: '🦷', brain: '🧠', surgery: '⚕️', gyneco: '👩‍⚕️',
};

/* ── Services data ──────────────────────────────────────────── */
const SERVICES = [
  { icon: '🧪', name: 'Laboratory Services',   desc: 'Advanced diagnostics & pathology' },
  { icon: '❤️', name: 'Heart Disease',          desc: 'Cardiology & cardiovascular care' },
  { icon: '🦷', name: 'Dental Care',            desc: 'Complete oral health treatments' },
  { icon: '⚕️', name: 'Body Surgery',           desc: 'General & laparoscopic surgery' },
  { icon: '🧠', name: 'Neurology',              desc: 'Brain & nervous system specialists' },
  { icon: '👩‍⚕️', name: 'Gynecology',           desc: 'Women\'s health & maternity' },
];

/* ── Tab button ─────────────────────────────────────────────── */
function TabBtn({ active, onClick, children, color }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: '12px 8px',
        border: 'none',
        borderBottom: active ? `3px solid ${color}` : '3px solid transparent',
        background: 'none',
        fontWeight: active ? 700 : 500,
        fontSize: '14px',
        color: active ? color : '#64748b',
        cursor: 'pointer',
        transition: 'all 0.2s',
        letterSpacing: '0.02em',
      }}
    >
      {children}
    </button>
  );
}

/* ── Main Component ─────────────────────────────────────────── */
export default function LandingLogin() {
  const { login } = useContext(AuthContext);
  const navigate  = useNavigate();

  // Section refs
  const heroRef     = useRef(null);
  const servicesRef = useRef(null);
  const doctorsRef  = useRef(null);
  const aboutRef    = useRef(null);
  const contactRef  = useRef(null);
  const loginRef    = useRef(null);

  const scrollTo = (ref) => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const scrollToLogin = () => loginRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const NAV_LINKS = [
    { label: 'Home',     ref: heroRef },
    { label: 'Services', ref: servicesRef },
    { label: 'Doctors',  ref: doctorsRef },
    { label: 'About',    ref: aboutRef },
    { label: 'Contact',  ref: contactRef },
  ];

  const [tab,      setTab]      = useState('PATIENT'); // PATIENT | DOCTOR | ADMIN
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const TAB_COLOR = { PATIENT: '#0d9488', DOCTOR: '#1e40af', ADMIN: '#7c3aed' };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      /* Choose endpoint based on tab */
      const endpoint = tab === 'ADMIN' ? '/api/auth/admin-login' : '/api/auth/login';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || 'Invalid credentials');
      }
      const data = await res.json();

      /* Admin goes straight to /admin */
      if (tab === 'ADMIN') {
        login(data);
        navigate('/admin');
        return;
      }

      /* Patient/Doctor — validate role matches selected tab */
      const returnedRole = (data.role || '').toUpperCase();
      if (returnedRole !== tab) {
        throw new Error(`This account is a ${returnedRole}. Please select the "${returnedRole.charAt(0) + returnedRole.slice(1).toLowerCase()}" tab.`);
      }
      login(data);
      navigate('/home');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", color: '#1e293b', minHeight: '100vh' }}>

      {/* ── Top Info Bar ─────────────────────────────────────────── */}
      <div style={{
        background: '#0f172a',
        color: 'rgba(255,255,255,0.75)',
        fontSize: '12px',
        padding: '7px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '8px',
      }}>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <span>📧 info@cityhospital.com</span>
          <span>📍 City Hospital, Sector 37</span>
        </div>
        <div style={{ fontWeight: 600, color: 'white', letterSpacing: '0.05em' }}>
          📞 Call Now: +1-800-CITY-HOSP
        </div>
      </div>

      {/* ── Navbar ───────────────────────────────────────────────── */}
      <nav style={{
        background: 'white',
        borderBottom: '1px solid #e2e8f0',
        padding: '16px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '28px' }}>🏥</span>
          <div>
            <div style={{ fontWeight: 900, fontSize: '20px', letterSpacing: '-0.5px', color: '#0f172a' }}>City Hospital</div>
            <div style={{ fontSize: '10px', color: '#64748b', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Total Health Care Solution</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '28px', alignItems: 'center', fontSize: '14px', fontWeight: 500 }}>
          {NAV_LINKS.map(({ label, ref }) => (
            <button
              key={label}
              onClick={() => scrollTo(ref)}
              style={{ background: 'none', border: 'none', color: '#475569', textDecoration: 'none', transition: 'color 0.2s', cursor: 'pointer', fontWeight: 500, fontSize: '14px', padding: 0 }}
              onMouseEnter={e => e.currentTarget.style.color = '#0d9488'}
              onMouseLeave={e => e.currentTarget.style.color = '#475569'}
            >{label}</button>
          ))}
          <button
            onClick={scrollToLogin}
            style={{
              background: 'linear-gradient(135deg, #0d9488, #0f766e)',
              color: 'white', border: 'none', padding: '9px 20px',
              borderRadius: '8px', fontWeight: 700, fontSize: '13px',
              cursor: 'pointer', boxShadow: '0 2px 8px rgba(13,148,136,0.3)',
              transition: 'transform 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
            onMouseLeave={e => e.currentTarget.style.transform = ''}
          >Login / Register</button>
        </div>
      </nav>

      {/* ── Hero Section ─────────────────────────────────────────── */}
      <section ref={heroRef} style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 40%, #0f766e 100%)',
        minHeight: '520px',
        display: 'flex',
        alignItems: 'center',
        padding: '60px 40px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Real hospital background image */}
        <img
          src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1400&auto=format&fit=crop&q=60"
          alt="City Hospital building"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.18, zIndex: 0 }}
        />
        {/* Gradient overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(15,23,42,0.92) 0%, rgba(30,58,95,0.85) 50%, rgba(15,118,110,0.80) 100%)', zIndex: 0 }} />

        <div style={{ maxWidth: '1100px', margin: '0 auto', width: '100%', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }}>
            {/* Left: text */}
            <div>
              <div style={{ fontSize: '12px', color: '#34d399', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '16px' }}>
                ✦ Total Health Care Solution
              </div>
              <h1 style={{ fontSize: '52px', fontWeight: 900, lineHeight: 1.1, color: 'white', margin: '0 0 20px', letterSpacing: '-1px' }}>
                Your Most<br />
                <span style={{ color: '#34d399' }}>Trusted</span> Health<br />
                Partner
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '16px', lineHeight: 1.7, marginBottom: '32px', maxWidth: '420px' }}>
                City Hospital provides comprehensive healthcare with world-class specialists, cutting-edge technology, and compassionate care — available 24/7 for you and your family.
              </p>
              <button
                onClick={scrollToLogin}
                style={{
                  background: 'linear-gradient(135deg, #0d9488, #0f766e)',
                  color: 'white', border: 'none', padding: '14px 32px',
                  borderRadius: '10px', fontWeight: 800, fontSize: '14px',
                  cursor: 'pointer', letterSpacing: '0.05em', textTransform: 'uppercase',
                  boxShadow: '0 4px 16px rgba(13,148,136,0.5)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(13,148,136,0.6)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 16px rgba(13,148,136,0.5)'; }}
              >Make an Appointment →</button>
            </div>

            {/* Right: floating stat cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {[
                { icon: '👨‍⚕️', num: '50+', label: 'Expert Doctors' },
                { icon: '🏥', num: '24/7', label: 'Emergency Care' },
                { icon: '🧪', num: '200+', label: 'Lab Tests' },
                { icon: '😊', num: '10K+', label: 'Happy Patients' },
              ].map(s => (
                <div key={s.label} style={{
                  background: 'rgba(255,255,255,0.08)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '16px', padding: '24px',
                  textAlign: 'center', color: 'white',
                  transition: 'background 0.2s',
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.14)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                >
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>{s.icon}</div>
                  <div style={{ fontWeight: 900, fontSize: '26px', color: '#34d399' }}>{s.num}</div>
                  <div style={{ fontSize: '12px', opacity: 0.75, marginTop: '4px' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 3 Info Cards ─────────────────────────────────────────── */}
      <div style={{ background: '#f8fafc', padding: '0 40px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '24px', transform: 'translateY(-50px)' }}>
          {/* Card 1 */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '28px', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
            <div style={{ color: '#0d9488', marginBottom: '14px' }}>{Icon.steth}</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>24 Hours Service</div>
            <div style={{ fontWeight: 800, fontSize: '18px', marginBottom: '10px', color: '#0f172a' }}>Online Appointment</div>
            <p style={{ color: '#64748b', fontSize: '13px', lineHeight: 1.6, marginBottom: '18px' }}>Get all-time support for emergency. We have introduced the principle of family medicine.</p>
            <button onClick={scrollToLogin} style={{ background: '#0f172a', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 700, fontSize: '12px', cursor: 'pointer', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Make Appointment
            </button>
          </div>

          {/* Card 2 */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '28px', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
            <div style={{ color: '#0d9488', marginBottom: '14px' }}>{Icon.clock}</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>Timing Schedule</div>
            <div style={{ fontWeight: 800, fontSize: '18px', marginBottom: '12px', color: '#0f172a' }}>Working Hours</div>
            <div style={{ fontSize: '13px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[['Sun – Wed', '8:00 – 17:00'], ['Thu – Fri', '9:00 – 17:00'], ['Sat – Sun', '10:00 – 17:00']].map(([day, time]) => (
                <div key={day} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #f1f5f9', paddingBottom: '6px' }}>
                  <span style={{ color: '#64748b' }}>{day}</span>
                  <span style={{ fontWeight: 600, color: '#0d9488' }}>{time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 3 */}
          <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e3a5f)', borderRadius: '16px', padding: '28px', boxShadow: '0 8px 32px rgba(0,0,0,0.2)', color: 'white' }}>
            <div style={{ color: '#34d399', marginBottom: '14px' }}>{Icon.phone}</div>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>Emergency Cases</div>
            <div style={{ fontWeight: 900, fontSize: '22px', marginBottom: '10px', color: '#34d399' }}>+1-800-CITY-HOSP</div>
            <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13px', lineHeight: 1.6 }}>Get all-time support for emergency. We have introduced the principle of family medicine. Get connected with us for any urgency.</p>
          </div>
        </div>
      </div>

      {/* ── Services ─────────────────────────────────────────────── */}
      <section ref={servicesRef} style={{ background: '#f8fafc', padding: '20px 40px 80px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '36px', fontWeight: 900, color: '#0f172a', margin: 0, letterSpacing: '-0.5px' }}>Award Winning Patient Care</h2>
            <div style={{ width: '48px', height: '4px', background: 'linear-gradient(90deg, #0d9488, #34d399)', borderRadius: '2px', margin: '14px auto 0' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '20px' }}>
            {SERVICES.map(s => (
              <div key={s.name} style={{
                background: 'white',
                borderRadius: '16px',
                padding: '28px',
                display: 'flex',
                alignItems: 'center',
                gap: '18px',
                border: '1px solid #e2e8f0',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(13,148,136,0.15)'; e.currentTarget.style.borderColor = '#0d9488'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
              >
                <div style={{ fontSize: '40px', flexShrink: 0, background: '#f0fdfa', borderRadius: '12px', width: 60, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.icon}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a', marginBottom: '4px' }}>{s.name}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Doctors Section ──────────────────────────────────────── */}
      <section ref={doctorsRef} style={{ background: 'white', padding: '80px 40px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '36px', fontWeight: 900, color: '#0f172a', margin: 0 }}>Meet Our Specialists</h2>
            <div style={{ width: '48px', height: '4px', background: 'linear-gradient(90deg, #0d9488, #34d399)', borderRadius: '2px', margin: '14px auto 0' }} />
            <p style={{ color: '#64748b', marginTop: '14px', fontSize: '15px' }}>Expert physicians dedicated to your well-being</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
            {[
              { name: 'Dr. Sarah Mitchell', spec: 'Cardiologist',    exp: '15 yrs', photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&auto=format&fit=crop&q=80' },
              { name: 'Dr. James Rivera',   spec: 'Neurologist',     exp: '12 yrs', photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&auto=format&fit=crop&q=80' },
              { name: 'Dr. Priya Sharma',   spec: 'Gynecologist',    exp: '10 yrs', photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=200&h=200&auto=format&fit=crop&q=80' },
              { name: 'Dr. Alan Chen',      spec: 'Surgeon',         exp: '18 yrs', photo: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=200&h=200&auto=format&fit=crop&q=80' },
            ].map(d => (
              <div key={d.name} style={{
                background: '#f8fafc', borderRadius: '20px', padding: '28px 20px',
                textAlign: 'center', border: '1px solid #e2e8f0',
                transition: 'all 0.25s', cursor: 'pointer',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(13,148,136,0.15)'; e.currentTarget.style.borderColor = '#0d9488'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; e.currentTarget.style.borderColor = '#e2e8f0'; }}
              >
                <img
                  src={d.photo}
                  alt={d.name}
                  style={{ width: 90, height: 90, borderRadius: '50%', objectFit: 'cover', border: '3px solid #0d9488', marginBottom: '14px', display: 'block', margin: '0 auto 14px' }}
                  onError={e => { e.currentTarget.style.display = 'none'; }}
                />
                <div style={{ fontWeight: 800, fontSize: '15px', color: '#0f172a', marginBottom: '4px' }}>{d.name}</div>
                <div style={{ fontSize: '13px', color: '#0d9488', fontWeight: 600, marginBottom: '8px' }}>{d.spec}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Experience: {d.exp}</div>
                <button
                  onClick={scrollToLogin}
                  style={{ marginTop: '16px', background: 'linear-gradient(135deg, #0d9488, #0f766e)', color: 'white', border: 'none', padding: '8px 20px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                >Book Appointment</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── About Section ────────────────────────────────────────── */}
      <section ref={aboutRef} style={{ background: 'linear-gradient(135deg, #f0fdfa, #e0f2fe)', padding: '80px 40px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#0d9488', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '14px' }}>✦ About Us</div>
            <h2 style={{ fontSize: '38px', fontWeight: 900, color: '#0f172a', margin: '0 0 20px', lineHeight: 1.15 }}>Committed to<br /><span style={{ color: '#0d9488' }}>Excellence</span> in Care</h2>
            <p style={{ color: '#475569', fontSize: '15px', lineHeight: 1.8, marginBottom: '24px' }}>
              City Hospital has been serving the community for over 25 years. We combine cutting-edge medical technology with compassionate patient care to deliver outcomes that matter.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '28px' }}>
              {[['🏆','Award Winning'],['🔬','Advanced Labs'],['🌍','24/7 Service'],['💊','1000+ Medicines']].map(([ic,lb]) => (
                <div key={lb} style={{ background: 'white', borderRadius: '12px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                  <span style={{ fontSize: '20px' }}>{ic}</span>
                  <span style={{ fontWeight: 600, fontSize: '13px', color: '#0f172a' }}>{lb}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '32px' }}>
              {[{num:'25+',label:'Years'},{num:'50+',label:'Doctors'},{num:'10K+',label:'Patients'},{num:'200+',label:'Lab Tests'}].map(s => (
                <div key={s.label} style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 900, fontSize: '26px', color: '#0d9488' }}>{s.num}</div>
                  <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
          {/* Right: real hospital interior photo */}
          <div style={{ position: 'relative' }}>
            <img
              src="https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600&auto=format&fit=crop&q=80"
              alt="City Hospital interior"
              style={{ width: '100%', height: '380px', objectFit: 'cover', borderRadius: '24px', boxShadow: '0 24px 60px rgba(13,148,136,0.2)' }}
            />
            <div style={{ position: 'absolute', bottom: 20, left: 20, background: 'white', borderRadius: '14px', padding: '14px 18px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'linear-gradient(135deg,#0d9488,#34d399)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>🏆</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '13px', color: '#0f172a' }}>JCI Accredited</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>International Safety Standards</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Contact Section ──────────────────────────────────────── */}
      <section ref={contactRef} style={{ background: 'white', padding: '80px 40px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '36px', fontWeight: 900, color: '#0f172a', margin: 0 }}>Get In Touch</h2>
            <div style={{ width: '48px', height: '4px', background: 'linear-gradient(90deg, #0d9488, #34d399)', borderRadius: '2px', margin: '14px auto 0' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
            {[
              { icon: '📧', title: 'Email Us', value: 'info@cityhospital.com', sub: 'We reply within 24 hours' },
              { icon: '📞', title: 'Call Us', value: '+1-800-CITY-HOSP', sub: 'Mon–Fri, 08:30–18:00' },
              { icon: '📍', title: 'Visit Us', value: 'City Hospital, Sector 37', sub: 'Emergency 24/7 open' },
            ].map(c => (
              <div key={c.title} style={{
                background: '#f8fafc', borderRadius: '20px', padding: '32px',
                textAlign: 'center', border: '1px solid #e2e8f0',
                transition: 'all 0.25s',
              }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 12px 32px rgba(13,148,136,0.12)'; e.currentTarget.style.borderColor = '#0d9488'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.borderColor = '#e2e8f0'; }}
              >
                <div style={{ fontSize: '36px', marginBottom: '14px' }}>{c.icon}</div>
                <div style={{ fontWeight: 700, fontSize: '16px', color: '#0f172a', marginBottom: '8px' }}>{c.title}</div>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#0d9488', marginBottom: '6px' }}>{c.value}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>{c.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Login Section (the star of the show) ─────────────────── */}
      <section ref={loginRef} style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
        padding: '80px 40px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', background: 'rgba(13,148,136,0.08)', top: -200, right: -100 }} />
        <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'rgba(59,130,246,0.07)', bottom: -100, left: 50 }} />
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', alignItems: 'center', position: 'relative', zIndex: 1 }}>
          {/* Left: copy */}
          <div style={{ color: 'white' }}>
            <div style={{ fontSize: '12px', color: '#34d399', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '16px' }}>
              ✦ Secure Portal
            </div>
            <h2 style={{ fontSize: '42px', fontWeight: 900, lineHeight: 1.15, margin: '0 0 20px', letterSpacing: '-0.5px' }}>
              Access Your<br />
              <span style={{ color: '#34d399' }}>Health Portal</span>
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '15px', lineHeight: 1.7, marginBottom: '36px' }}>
              City Hospital's secure portal gives you instant access to appointments, prescriptions, test results, and your complete medical history — from anywhere.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { icon: '🩺', title: 'Patients', desc: 'Book appointments & view prescriptions' },
                { icon: '👨‍⚕️', title: 'Doctors', desc: 'Manage schedule & write prescriptions' },
                { icon: '🔐', title: 'Admins', desc: 'Full system control & oversight' },
              ].map(item => (
                <div key={item.title} style={{ display: 'flex', alignItems: 'center', gap: '14px', background: 'rgba(255,255,255,0.06)', borderRadius: '12px', padding: '14px 18px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <span style={{ fontSize: '24px' }}>{item.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '14px' }}>{item.title}</div>
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: login form card */}
          <div style={{
            background: 'white',
            borderRadius: '24px',
            overflow: 'hidden',
            boxShadow: '0 32px 80px rgba(0,0,0,0.4)',
          }}>
            {/* Tab header */}
            <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9', padding: '0 8px' }}>
              <TabBtn active={tab === 'PATIENT'} onClick={() => { setTab('PATIENT'); setError(''); }} color={TAB_COLOR.PATIENT}>
                🩺 Patient
              </TabBtn>
              <TabBtn active={tab === 'DOCTOR'} onClick={() => { setTab('DOCTOR'); setError(''); }} color={TAB_COLOR.DOCTOR}>
                👨‍⚕️ Doctor
              </TabBtn>
              <TabBtn active={tab === 'ADMIN'} onClick={() => { setTab('ADMIN'); setError(''); }} color={TAB_COLOR.ADMIN}>
                🔐 Admin
              </TabBtn>
            </div>

            {/* Form body */}
            <div style={{ padding: '32px' }}>
              {/* Role description badge */}
              <div style={{
                background: `${TAB_COLOR[tab]}12`,
                border: `1px solid ${TAB_COLOR[tab]}25`,
                borderRadius: '10px',
                padding: '10px 16px',
                marginBottom: '24px',
                fontSize: '13px',
                color: TAB_COLOR[tab],
                fontWeight: 600,
              }}>
                {tab === 'PATIENT' && '🩺 Login with your patient account to manage appointments & prescriptions.'}
                {tab === 'DOCTOR'  && '👨‍⚕️ Login with your doctor account to manage your schedule & patients.'}
                {tab === 'ADMIN'   && '🔐 Admin access — enter your admin credentials to manage the system.'}
              </div>

              {/* Error */}
              {error && (
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: 500 }}>
                  ⚠ {error}
                </div>
              )}

              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder={tab === 'ADMIN' ? 'admin@cityhospital.com' : 'Enter your email'}
                    style={{
                      width: '100%', padding: '11px 14px', border: `1.5px solid ${error ? '#fca5a5' : '#e2e8f0'}`,
                      borderRadius: '10px', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
                      transition: 'border-color 0.2s', background: '#f9fafb', marginBottom: 0,
                    }}
                    onFocus={e => e.target.style.borderColor = TAB_COLOR[tab]}
                    onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    style={{
                      width: '100%', padding: '11px 14px', border: `1.5px solid ${error ? '#fca5a5' : '#e2e8f0'}`,
                      borderRadius: '10px', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
                      transition: 'border-color 0.2s', background: '#f9fafb', marginBottom: 0,
                    }}
                    onFocus={e => e.target.style.borderColor = TAB_COLOR[tab]}
                    onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%', padding: '13px',
                    background: loading ? '#e2e8f0' : `linear-gradient(135deg, ${TAB_COLOR[tab]}, ${TAB_COLOR[tab]}cc)`,
                    color: loading ? '#94a3b8' : 'white',
                    border: 'none', borderRadius: '10px',
                    fontWeight: 800, fontSize: '15px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    boxShadow: loading ? 'none' : `0 4px 14px ${TAB_COLOR[tab]}40`,
                    transition: 'all 0.2s',
                    letterSpacing: '0.02em',
                  }}
                >
                  {loading ? '⏳ Signing in…' : `Sign In as ${tab.charAt(0) + tab.slice(1).toLowerCase()}`}
                </button>
              </form>

              {/* Register link (only for non-admin) */}
              {tab !== 'ADMIN' && (
                <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#64748b' }}>
                  Don't have an account?{' '}
                  <a href="/register" style={{ color: TAB_COLOR[tab], fontWeight: 700, textDecoration: 'none' }}>
                    Register here →
                  </a>
                  <br />
                  <a href="/forgot-password" style={{ color: '#94a3b8', fontSize: '12px', marginTop: '6px', display: 'inline-block', textDecoration: 'none' }}>
                    Forgot Password?
                  </a>
                </div>
              )}

              {tab === 'ADMIN' && (
                <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '12px', color: '#94a3b8' }}>
                  🔒 Admin access is restricted. Contact IT support if you need credentials.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer style={{ background: '#0f172a', color: 'rgba(255,255,255,0.7)', padding: '60px 40px 30px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '60px', marginBottom: '48px' }}>
            {/* Brand */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <span style={{ fontSize: '28px' }}>🏥</span>
                <div style={{ fontWeight: 900, fontSize: '18px', color: 'white' }}>City Hospital</div>
              </div>
              <p style={{ fontSize: '13px', lineHeight: 1.8, maxWidth: '300px', color: 'rgba(255,255,255,0.55)' }}>
                The City Hospital Management System is designed to provide seamless patient care. Our platform manages patient information, room availability, staff scheduling, and much more.
              </p>
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                {['f', 't', 'in'].map(s => (
                  <div key={s} style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '14px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                  >{s}</div>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <div style={{ fontWeight: 800, fontSize: '15px', color: 'white', marginBottom: '16px' }}>Quick Links</div>
              <div style={{ width: '40px', height: '3px', background: '#0d9488', borderRadius: '2px', marginBottom: '16px' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                {[
                  { label: 'Home',           ref: heroRef },
                  { label: 'Services',       ref: servicesRef },
                  { label: 'Our Doctors',    ref: doctorsRef },
                  { label: 'About Us',       ref: aboutRef },
                  { label: 'Contact',        ref: contactRef },
                  { label: 'Login / Portal', ref: loginRef },
                ].map(({ label, ref }) => (
                  <button key={label} onClick={() => scrollTo(ref)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.55)', textDecoration: 'none', transition: 'color 0.2s', cursor: 'pointer', fontSize: '13px', textAlign: 'left', padding: 0 }}
                    onMouseEnter={e => e.currentTarget.style.color = '#34d399'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.55)'}
                  >→ {label}</button>
                ))}
              </div>
            </div>

            {/* Contact */}
            <div>
              <div style={{ fontWeight: 800, fontSize: '15px', color: 'white', marginBottom: '16px' }}>Get In Touch</div>
              <div style={{ width: '40px', height: '3px', background: '#0d9488', borderRadius: '2px', marginBottom: '16px' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px' }}>
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>📧 Support Available 24/7</div>
                  <div style={{ color: '#34d399', fontWeight: 600 }}>info@cityhospital.com</div>
                </div>
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>📞 Mon to Fri: 08:30 – 18:00</div>
                  <div style={{ color: 'white', fontWeight: 700, fontSize: '16px' }}>+1-800-CITY-HOSP</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'rgba(255,255,255,0.35)' }}>
            <div>© 2026 City Hospital Management System. All rights reserved.</div>
            <div>Built with ❤️ for better healthcare</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
