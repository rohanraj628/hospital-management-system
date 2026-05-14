import { useState, useEffect, useContext } from 'react';
import { AuthContext, authFetch } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

/* ── Animations ─────────────────────────────────────────────── */
const ANIMATIONS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
  @keyframes fadeIn  { from { opacity:0 } to { opacity:1 } }
  @keyframes slideUp { from { opacity:0; transform:translateY(18px) } to { opacity:1; transform:translateY(0) } }
  * { font-family: 'Inter', sans-serif; box-sizing: border-box; }
`;

/* ══════════════════════════════════════════════════════════════
 *  All sub-components defined OUTSIDE AdminDashboard so they
 *  have stable identities across re-renders. If they were
 *  defined inside, React would unmount/remount them on every
 *  keystroke (losing input focus).
 * ══════════════════════════════════════════════════════════════ */

/* ── StatCard ────────────────────────────────────────────────── */
function StatCard({ icon, label, value, color }) {
  return (
    <div style={{
      background: 'white', borderRadius: '18px', padding: '24px',
      border: `1px solid ${color}20`, borderTop: `4px solid ${color}`,
      boxShadow: '0 2px 12px rgba(0,0,0,0.05)', transition: 'all 0.2s',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 12px 28px ${color}22`; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.05)'; }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: '32px', fontWeight: 900, color: '#0f172a', lineHeight: 1 }}>{value ?? '—'}</div>
          <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, marginTop: '8px' }}>{label}</div>
        </div>
        <div style={{ width: 48, height: 48, borderRadius: '12px', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>{icon}</div>
      </div>
    </div>
  );
}

/* ── Modal ──────────────────────────────────────────────────── */
function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 9999, backdropFilter: 'blur(6px)', animation: 'fadeIn 0.15s',
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: 'white', borderRadius: '24px', padding: '36px',
        width: '100%', maxWidth: '500px', margin: '16px',
        boxShadow: '0 40px 100px rgba(0,0,0,0.3)', animation: 'slideUp 0.2s',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
          <div style={{ fontWeight: 800, fontSize: '19px', color: '#0f172a' }}>{title}</div>
          <button onClick={onClose} style={{ width: 34, height: 34, border: 'none', borderRadius: '10px', background: '#f1f5f9', cursor: 'pointer', fontSize: '16px', color: '#64748b' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── Input Field ─────────────────────────────────────────────── */
function Field({ label, type = 'text', value, onChange, placeholder, required, color = '#7c3aed' }) {
  return (
    <div style={{ marginBottom: '18px' }}>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}{required && <span style={{ color: '#ef4444' }}> *</span>}
      </label>
      <input
        type={type} value={value} onChange={onChange} placeholder={placeholder} required={required}
        style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', outline: 'none', background: '#f8fafc', transition: 'border-color 0.15s' }}
        onFocus={e => e.target.style.borderColor = color}
        onBlur={e => e.target.style.borderColor = '#e2e8f0'}
      />
    </div>
  );
}

/* ── SubmitBtn ───────────────────────────────────────────────── */
function SubmitBtn({ label, loading, color }) {
  return (
    <button type="submit" disabled={loading} style={{
      width: '100%', padding: '13px', border: 'none', borderRadius: '12px',
      background: loading ? '#e2e8f0' : `linear-gradient(135deg, ${color}, ${color}cc)`,
      color: loading ? '#94a3b8' : 'white', fontWeight: 800, fontSize: '15px',
      cursor: loading ? 'not-allowed' : 'pointer',
      boxShadow: loading ? 'none' : `0 4px 14px ${color}40`,
    }}>
      {loading ? '⏳ Saving…' : label}
    </button>
  );
}

/* ── Confirm Delete ──────────────────────────────────────────── */
function Confirm({ name, onConfirm, onCancel }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, backdropFilter: 'blur(4px)' }}>
      <div style={{ background: 'white', borderRadius: '20px', padding: '36px', maxWidth: '380px', width: '90%', textAlign: 'center', boxShadow: '0 32px 80px rgba(0,0,0,0.3)', animation: 'slideUp 0.2s' }}>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>🗑️</div>
        <div style={{ fontWeight: 800, fontSize: '18px', marginBottom: '8px' }}>Delete "{name}"?</div>
        <div style={{ color: '#64748b', fontSize: '14px', marginBottom: '28px', lineHeight: 1.6 }}>
          This cannot be undone. If the user has linked appointments, the delete may fail.
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={onCancel} style={{ flex: 1, padding: '12px', border: '1.5px solid #e2e8f0', borderRadius: '10px', background: 'white', cursor: 'pointer', fontWeight: 600, fontSize: '14px' }}>Cancel</button>
          <button onClick={onConfirm} style={{ flex: 1, padding: '12px', border: 'none', borderRadius: '10px', background: 'linear-gradient(135deg,#ef4444,#dc2626)', color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: '14px' }}>Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ── Toast ───────────────────────────────────────────────────── */
function Toast({ msg, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3500); return () => clearTimeout(t); }, []);
  return (
    <div style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 11000, background: type === 'success' ? '#22c55e' : '#ef4444', color: 'white', padding: '14px 22px', borderRadius: '14px', fontWeight: 700, fontSize: '14px', boxShadow: '0 8px 28px rgba(0,0,0,0.25)', animation: 'slideUp 0.25s', display: 'flex', alignItems: 'center', gap: '8px' }}>
      {type === 'success' ? '✅' : '❌'} {msg}
    </div>
  );
}

/* ── UserForm — props-driven, stable identity ────────────────── */
function UserForm({ role, isEdit, form, onChange, onSubmit, busy }) {
  const color = role === 'PATIENT' ? '#3b82f6' : '#0d9488';
  return (
    <form onSubmit={onSubmit}>
      <Field label="Full Name"  value={form.name}     onChange={e => onChange('name', e.target.value)}     placeholder="e.g. John Smith"       required color={color} />
      <Field label="Email"      type="email" value={form.email} onChange={e => onChange('email', e.target.value)}    placeholder="email@example.com"     required color={color} />
      <Field label="Phone"      value={form.phone}    onChange={e => onChange('phone', e.target.value)}    placeholder="+91 9876543210"                      color={color} />
      {!isEdit && (
        <>
          <Field label="Password" value={form.password} onChange={e => onChange('password', e.target.value)} placeholder="Default password" required color={color} />
          <div style={{ fontSize: '12px', color: '#94a3b8', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', marginBottom: '20px', borderLeft: '3px solid #e2e8f0' }}>
            ℹ️ User can change their password via Forgot Password later.
          </div>
        </>
      )}
      <SubmitBtn label={isEdit ? '💾 Save Changes' : `➕ Create ${role === 'PATIENT' ? 'Patient' : 'Doctor'}`} loading={busy} color={color} />
    </form>
  );
}

/* ── MedForm — stable identity ───────────────────────────────── */
function MedForm({ value, onChange, onSubmit, busy }) {
  return (
    <form onSubmit={onSubmit}>
      <Field label="Medicine Name" value={value} onChange={e => onChange(e.target.value)} placeholder="e.g. Paracetamol 500mg" required color="#7c3aed" />
      <SubmitBtn label="Add Medicine" loading={busy} color="#7c3aed" />
    </form>
  );
}

/* ── UserTable — stable identity ─────────────────────────────── */
function UserTable({ list, role, onAdd, onEdit, onDelete }) {
  const isP   = role === 'PATIENT';
  const color = isP ? '#3b82f6' : '#0d9488';
  return (
    <div style={{ background: 'white', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
      <div style={{ padding: '18px 24px', background: `linear-gradient(135deg, ${color}, ${color}dd)`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: '15px', color: 'white' }}>{isP ? '🩺 Patient Directory' : '👨‍⚕️ Doctor Directory'}</div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', fontSize: '12px', fontWeight: 700, padding: '3px 10px', borderRadius: '20px' }}>{list.length} total</span>
          <button onClick={onAdd} style={{ background: 'white', color, border: 'none', padding: '8px 16px', borderRadius: '9px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
            ➕ Add {isP ? 'Patient' : 'Doctor'}
          </button>
        </div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {['#', 'Name', 'Email', 'Phone', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ padding: '12px 20px', textAlign: 'left', fontWeight: 700, fontSize: '11px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map(u => (
              <tr key={u.id} style={{ borderTop: '1px solid #f1f5f9', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                onMouseLeave={e => e.currentTarget.style.background = ''}
              >
                <td style={{ padding: '14px 20px', color: '#94a3b8', fontWeight: 600, fontSize: '12px' }}>#{u.id}</td>
                <td style={{ padding: '14px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, ${color}, ${color}99)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '14px', flexShrink: 0 }}>
                      {u.name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <div style={{ fontWeight: 700 }}>{isP ? u.name : `Dr. ${u.name}`}</div>
                  </div>
                </td>
                <td style={{ padding: '14px 20px', color: '#64748b' }}>{u.email}</td>
                <td style={{ padding: '14px 20px', color: '#64748b' }}>{u.mobileNumber || <span style={{ color: '#cbd5e1' }}>—</span>}</td>
                <td style={{ padding: '14px 20px' }}>
                  <span style={{ background: '#dcfce7', color: '#166534', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '20px' }}>✓ Active</span>
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => onEdit(u)}
                      style={{ background: `${color}15`, color, border: `1px solid ${color}30`, padding: '6px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = color; e.currentTarget.style.color = 'white'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = `${color}15`; e.currentTarget.style.color = color; }}
                    >✏️ Edit</button>
                    <button
                      onClick={() => onDelete(u)}
                      style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', padding: '6px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = 'white'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#ef4444'; }}
                    >🗑️ Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td colSpan={6} style={{ padding: '60px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>
                No {isP ? 'patients' : 'doctors'} yet. Click "Add" to create one.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 *  MAIN — AdminDashboard
 * ══════════════════════════════════════════════════════════════ */
export default function AdminDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [doctors,   setDoctors]   = useState([]);
  const [patients,  setPatients]  = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading,   setLoading]   = useState(true);

  /* ── Modal state ──────────────────────────────────────────── */
  // modal: null | 'addPatient' | 'editPatient' | 'addDoctor' | 'editDoctor' | 'addMed'
  const [modal,      setModal]      = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null); // { id, name, kind }
  const [toast,      setToast]      = useState(null);
  const [busy,       setBusy]       = useState(false);

  /* ── Form ─────────────────────────────────────────────────── */
  const EMPTY = { name: '', email: '', phone: '', password: 'changeme123' };
  const [form,    setForm]    = useState(EMPTY);
  const [medName, setMedName] = useState('');

  // Stable field change handler that doesn't recreate on render
  const handleFieldChange = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const showToast  = (msg, type = 'success') => setToast({ msg, type });
  const closeModal = () => { setModal(null); setEditTarget(null); setForm(EMPTY); };

  /* ── Data loading ─────────────────────────────────────────── */
  async function loadAll() {
    setLoading(true);
    try {
      const [drR, patR, medR] = await Promise.allSettled([
        authFetch('/api/admin/doctors'),
        authFetch('/api/admin/patients'),
        authFetch('/api/admin/medicines'),
      ]);
      if (drR.status  === 'fulfilled' && drR.value.ok)  setDoctors(await drR.value.json());
      if (patR.status === 'fulfilled' && patR.value.ok) setPatients(await patR.value.json());
      if (medR.status === 'fulfilled' && medR.value.ok) setMedicines(await medR.value.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadAll(); }, []);

  /* ── Add patient/doctor ───────────────────────────────────── */
  const handleAdd = async (e) => {
    e.preventDefault();
    const role = modal === 'addPatient' ? 'PATIENT' : 'DOCTOR';
    setBusy(true);
    try {
      const url = role === 'PATIENT' ? '/api/admin/patients' : '/api/admin/doctors';
      const res = await authFetch(url, { method: 'POST', body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone, password: form.password }) });
      const txt = await res.text();
      if (!res.ok) throw new Error(txt);
      showToast(`${role === 'PATIENT' ? 'Patient' : 'Doctor'} added!`);
      closeModal(); loadAll();
    } catch (e) { showToast(e.message, 'error'); }
    finally { setBusy(false); }
  };

  /* ── Edit patient/doctor ──────────────────────────────────── */
  const handleEdit = async (e) => {
    e.preventDefault();
    const role = modal === 'editPatient' ? 'PATIENT' : 'DOCTOR';
    setBusy(true);
    try {
      const url = role === 'PATIENT' ? `/api/admin/patients/${editTarget.id}` : `/api/admin/doctors/${editTarget.id}`;
      const res = await authFetch(url, { method: 'PUT', body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone }) });
      const txt = await res.text();
      if (!res.ok) throw new Error(txt);
      showToast('Updated successfully!');
      closeModal(); loadAll();
    } catch (e) { showToast(e.message, 'error'); }
    finally { setBusy(false); }
  };

  /* ── Delete ───────────────────────────────────────────────── */
  const handleDelete = async () => {
    const { id, kind } = confirmDel;
    setConfirmDel(null);
    try {
      const url = kind === 'patient' ? `/api/admin/patients/${id}` : kind === 'doctor' ? `/api/admin/doctors/${id}` : `/api/admin/medicines/${id}`;
      const res = await authFetch(url, { method: 'DELETE' });
      const txt = await res.text();
      if (!res.ok) throw new Error(txt);
      showToast('Deleted successfully.');
      loadAll();
    } catch (e) { showToast(e.message, 'error'); }
  };

  /* ── Add medicine ─────────────────────────────────────────── */
  const handleAddMed = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await authFetch('/api/admin/medicines', { method: 'POST', body: JSON.stringify({ name: medName }) });
      const txt = await res.text();
      if (!res.ok) throw new Error(txt);
      showToast('Medicine added!');
      setMedName(''); loadAll();
    } catch (e) { showToast(e.message, 'error'); }
    finally { setBusy(false); }
  };

  /* ── Open modal helpers ───────────────────────────────────── */
  const openAdd = (kind) => { setForm(EMPTY); setEditTarget(null); setModal(kind === 'patient' ? 'addPatient' : 'addDoctor'); };
  const openEdit = (kind, u) => {
    setForm({ name: u.name || '', email: u.email || '', phone: u.mobileNumber || '', password: '' });
    setEditTarget(u);
    setModal(kind === 'patient' ? 'editPatient' : 'editDoctor');
  };
  const openDel = (kind, u) => setConfirmDel({ id: u.id, name: u.name, kind });
  const handleLogout = () => { logout(); navigate('/login'); };

  const TABS = [
    { key: 'overview',  label: '📊 Overview' },
    { key: 'patients',  label: '🩺 Patients' },
    { key: 'doctors',   label: '👨‍⚕️ Doctors' },
    { key: 'medicines', label: '💊 Medicines' },
  ];

  /* ── Render ─────────────────────────────────────────────────  */
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9' }}>
      <style>{ANIMATIONS}</style>

      {/* ── Modals ── */}
      {(modal === 'addPatient') && (
        <Modal title="➕ New Patient" onClose={closeModal}>
          <UserForm role="PATIENT" isEdit={false} form={form} onChange={handleFieldChange} onSubmit={handleAdd} busy={busy} />
        </Modal>
      )}
      {(modal === 'editPatient') && (
        <Modal title={`✏️ Edit Patient — ${editTarget?.name}`} onClose={closeModal}>
          <UserForm role="PATIENT" isEdit={true} form={form} onChange={handleFieldChange} onSubmit={handleEdit} busy={busy} />
        </Modal>
      )}
      {(modal === 'addDoctor') && (
        <Modal title="➕ New Doctor" onClose={closeModal}>
          <UserForm role="DOCTOR" isEdit={false} form={form} onChange={handleFieldChange} onSubmit={handleAdd} busy={busy} />
        </Modal>
      )}
      {(modal === 'editDoctor') && (
        <Modal title={`✏️ Edit Doctor — Dr. ${editTarget?.name}`} onClose={closeModal}>
          <UserForm role="DOCTOR" isEdit={true} form={form} onChange={handleFieldChange} onSubmit={handleEdit} busy={busy} />
        </Modal>
      )}

      {confirmDel && <Confirm name={confirmDel.name} onConfirm={handleDelete} onCancel={() => setConfirmDel(null)} />}
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}

      {/* ── Sidebar ── */}
      <aside style={{ width: '260px', background: 'linear-gradient(180deg, #0f172a, #1e3a5f)', color: 'white', display: 'flex', flexDirection: 'column', padding: '28px 0', position: 'sticky', top: 0, height: '100vh', flexShrink: 0 }}>
        <div style={{ padding: '0 24px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <span style={{ fontSize: '26px' }}>🏥</span>
            <div style={{ fontWeight: 900, fontSize: '17px' }}>City Hospital</div>
          </div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.38)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Admin Control Panel</div>
        </div>
        <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🔐</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '14px' }}>{user?.name || 'Administrator'}</div>
            <div style={{ fontSize: '11px', color: '#a855f7', fontWeight: 600 }}>Administrator</div>
          </div>
        </div>
        <nav style={{ flex: 1, padding: '14px 12px' }}>
          {TABS.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
              width: '100%', textAlign: 'left', padding: '12px 16px', borderRadius: '10px', border: 'none',
              background: activeTab === t.key ? 'rgba(255,255,255,0.1)' : 'transparent',
              color: activeTab === t.key ? 'white' : 'rgba(255,255,255,0.5)',
              fontWeight: activeTab === t.key ? 700 : 500, fontSize: '14px', cursor: 'pointer',
              marginBottom: '2px', borderLeft: `3px solid ${activeTab === t.key ? '#7c3aed' : 'transparent'}`,
              transition: 'all 0.2s',
            }}>{t.label}</button>
          ))}
        </nav>
        <div style={{ padding: '0 12px' }}>
          <button onClick={handleLogout} style={{ width: '100%', padding: '11px', border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(239,68,68,0.1)', color: '#fca5a5', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>
            🚪 Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main style={{ flex: 1, padding: '36px 40px', overflowY: 'auto' }}>
        {/* Banner */}
        <div style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', borderRadius: '18px', padding: '24px 28px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <div style={{ fontSize: '22px', fontWeight: 900 }}>🔐 Admin Dashboard</div>
            <div style={{ opacity: 0.7, fontSize: '13px', marginTop: '4px' }}>Manage patients, doctors & medicines · City Hospital</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '14px', padding: '12px 18px', textAlign: 'right' }}>
            <div style={{ fontWeight: 800, fontSize: '15px' }}>{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
            <div style={{ fontSize: '11px', opacity: 0.7 }}>Today</div>
          </div>
        </div>

        {loading && <div style={{ textAlign: 'center', padding: '80px', color: '#94a3b8', fontSize: '15px' }}>⏳ Loading data…</div>}

        {/* ── Overview ── */}
        {!loading && activeTab === 'overview' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px,1fr))', gap: '18px', marginBottom: '32px' }}>
              <StatCard icon="👨‍⚕️" label="Registered Doctors"  value={doctors.length}   color="#0d9488" />
              <StatCard icon="🩺"  label="Registered Patients" value={patients.length}  color="#3b82f6" />
              <StatCard icon="💊"  label="Medicines in Stock"  value={medicines.length} color="#7c3aed" />
              <StatCard icon="🏥"  label="System Status"       value="Active"           color="#22c55e" />
            </div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>Quick Actions</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: '16px', marginBottom: '32px' }}>
              {[
                { label: 'Add Patient',  icon: '➕🩺', color: '#3b82f6', action: () => { setActiveTab('patients'); openAdd('patient'); } },
                { label: 'Add Doctor',   icon: '➕👨‍⚕️', color: '#0d9488', action: () => { setActiveTab('doctors'); openAdd('doctor'); } },
                { label: 'Add Medicine', icon: '➕💊', color: '#7c3aed', action: () => setActiveTab('medicines') },
              ].map(q => (
                <button key={q.label} onClick={q.action} style={{ background: 'white', border: `1px solid ${q.color}20`, borderTop: `4px solid ${q.color}`, borderRadius: '16px', padding: '20px', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', transition: 'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 20px ${q.color}20`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'; }}
                >
                  <span style={{ fontSize: '28px' }}>{q.icon}</span>
                  <span style={{ fontWeight: 700, fontSize: '14px', color: '#0f172a' }}>{q.label}</span>
                </button>
              ))}
            </div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>Recent Patients</div>
            <UserTable list={patients.slice(0, 5)} role="PATIENT" onAdd={() => openAdd('patient')} onEdit={u => openEdit('patient', u)} onDelete={u => openDel('patient', u)} />
          </div>
        )}

        {/* ── Patients ── */}
        {!loading && activeTab === 'patients' && (
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>All Registered Patients</div>
            <UserTable list={patients} role="PATIENT" onAdd={() => openAdd('patient')} onEdit={u => openEdit('patient', u)} onDelete={u => openDel('patient', u)} />
          </div>
        )}

        {/* ── Doctors ── */}
        {!loading && activeTab === 'doctors' && (
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>All Doctors</div>
            <UserTable list={doctors} role="DOCTOR" onAdd={() => openAdd('doctor')} onEdit={u => openEdit('doctor', u)} onDelete={u => openDel('doctor', u)} />
          </div>
        )}

        {/* ── Medicines ── */}
        {!loading && activeTab === 'medicines' && (
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>Medicine Inventory</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px', alignItems: 'start' }}>
              <div style={{ background: 'white', borderRadius: '18px', padding: '28px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                <div style={{ fontWeight: 800, fontSize: '16px', marginBottom: '20px' }}>➕ Add Medicine</div>
                <MedForm value={medName} onChange={setMedName} onSubmit={handleAddMed} busy={busy} />
              </div>
              <div style={{ background: 'white', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                <div style={{ padding: '18px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontWeight: 700, fontSize: '15px' }}>💊 Current Inventory</div>
                  <span style={{ background: '#f3e8ff', color: '#7c3aed', fontSize: '12px', fontWeight: 700, padding: '3px 10px', borderRadius: '20px' }}>{medicines.length} items</span>
                </div>
                <div style={{ maxHeight: '480px', overflowY: 'auto' }}>
                  {medicines.length === 0
                    ? <div style={{ padding: '48px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>No medicines yet. Add one →</div>
                    : medicines.map(m => (
                      <div key={m.id} style={{ padding: '14px 24px', borderBottom: '1px solid #f8fafc', display: 'flex', alignItems: 'center', gap: '14px', transition: 'background 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#faf5ff'}
                        onMouseLeave={e => e.currentTarget.style.background = ''}
                      >
                        <div style={{ width: 36, height: 36, borderRadius: '10px', background: '#f3e8ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>💊</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '14px' }}>{m.name}</div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>ID: #{m.id}</div>
                        </div>
                        <span style={{ background: '#dcfce7', color: '#166534', fontSize: '11px', fontWeight: 700, padding: '2px 10px', borderRadius: '10px' }}>Available</span>
                        <button
                          onClick={() => setConfirmDel({ id: m.id, name: m.name, kind: 'medicines' })}
                          style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', padding: '5px 10px', borderRadius: '7px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0 }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = 'white'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#ef4444'; }}
                        >🗑️</button>
                      </div>
                    ))
                  }
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
