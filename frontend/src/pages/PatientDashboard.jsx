import { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';

/* ── Digital signature — cursive name text ───────────────────── */
function makeSvgSignature(doctorName) {
  const name = (doctorName || 'Doctor').trim();
  const displayName = name.startsWith('Dr.') ? name : `Dr. ${name}`;
  // Estimate width: ~14px per char in cursive at font-size 28
  const W = Math.max(200, displayName.length * 15 + 40);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="64" viewBox="0 0 ${W} 64" style="display:block">
    <defs>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&amp;display=swap');
        .sig-text { font-family: 'Dancing Script', 'Brush Script MT', cursive; }
      </style>
    </defs>
    <!-- Underline -->
    <line x1="8" y1="52" x2="${W - 8}" y2="52" stroke="#94a3b8" stroke-width="1" stroke-dasharray="none"/>
    <!-- Name in cursive -->
    <text
      x="${W / 2}" y="46"
      text-anchor="middle"
      class="sig-text"
      font-size="28"
      fill="#1a2540"
      font-weight="700"
      letter-spacing="1"
    >${displayName}</text>
  </svg>`;
}


function printPrescription(p, patientName, patientEmail) {
  const doctorLabel = p.doctorName ? `Dr. ${p.doctorName}` : `Doctor #${p.doctorId}`;
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
  const signatureSvg = makeSvgSignature(p.doctorName || 'Doctor');

  const medicineRows = (p.medicines || []).map((m, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${m.medicineName || '—'}</strong></td>
      <td>${m.dosage || '—'}</td>
      <td>${m.durationDays || '—'} day(s)</td>
    </tr>`).join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&display=swap" rel="stylesheet"/>
<title>City Hospital — Prescription #${p.id}</title>
<style>
  @page { size: A4; margin: 10mm 12mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', Arial, sans-serif;
    color: #1e293b;
    background: #fff;
    font-size: 12px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* Single page wrapper */
  .page {
    width: 100%;
    height: 100vh;
    display: flex;
    flex-direction: column;
    padding: 0;
    overflow: hidden;
  }

  /* ── Header ── */
  .header {
    display: flex; align-items: center; justify-content: space-between;
    background: #0d9488; color: white;
    padding: 10px 16px; border-radius: 6px 6px 0 0;
    margin-bottom: 10px;
  }
  .logo-area { display: flex; align-items: center; gap: 10px; }
  .logo-circle {
    width: 40px; height: 40px; background: white; border-radius: 50%;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .logo-circle svg { width: 24px; height: 24px; fill: #0d9488; }
  .hospital-name { font-size: 18px; font-weight: 800; letter-spacing: -0.3px; }
  .hospital-sub  { font-size: 10px; opacity: 0.85; margin-top: 1px; }
  .rx-badge {
    background: white; color: #0d9488;
    font-size: 10px; font-weight: 800; padding: 3px 10px;
    border-radius: 20px; letter-spacing: 0.1em;
  }
  .header-right { text-align: right; font-size: 10px; opacity: 0.9; }
  .header-right strong { font-size: 12px; opacity: 1; }

  /* ── Info grid ── */
  .info-grid {
    display: grid; grid-template-columns: 1fr 1fr 1fr 1fr;
    border: 1px solid #e2e8f0; border-radius: 6px;
    overflow: hidden; margin-bottom: 10px;
  }
  .info-box {
    padding: 8px 12px; background: #f8fafc;
    border-right: 1px solid #e2e8f0;
  }
  .info-box:last-child { border-right: none; }
  .info-label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.08em; color: #94a3b8; margin-bottom: 3px; }
  .info-val   { font-size: 12px; font-weight: 700; color: #1e293b; }

  /* ── Section heading ── */
  .section-heading {
    font-size: 9px; font-weight: 800; text-transform: uppercase;
    letter-spacing: 0.12em; color: #0d9488;
    margin-bottom: 6px; display: flex; align-items: center; gap: 6px;
  }
  .section-heading::after { content:''; flex:1; height:1px; background:#ccfbf1; }

  /* ── Notes ── */
  .notes-box {
    background: #f0fdfa; border: 1px solid #99f6e4;
    border-radius: 6px; padding: 8px 12px;
    font-size: 12px; color: #134e4a; margin-bottom: 10px; line-height: 1.5;
  }

  /* ── Table ── */
  table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
  thead tr { background: #0d9488; color: white; }
  thead th { padding: 6px 10px; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; }
  tbody tr:nth-child(even) { background: #f8fafc; }
  tbody td { padding: 6px 10px; border-bottom: 1px solid #e2e8f0; font-size: 12px; }

  /* ── Footer ── */
  .footer {
    margin-top: auto;
    border-top: 1px solid #e2e8f0;
    padding-top: 8px;
    display: flex; justify-content: space-between; align-items: flex-end;
  }
  .footer-note { font-size: 9px; color: #94a3b8; max-width: 340px; line-height: 1.5; }

  /* ── Digital signature ── */
  .sign-block {
    text-align: center;
    min-width: 200px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 8px 14px 6px;
    background: #fafafa;
  }
  .sign-svg-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 62px;
    border-bottom: 1.5px solid #cbd5e1;
    margin-bottom: 5px;
  }
  .sign-label { font-size: 9px; color: #64748b; margin-top: 2px; font-style: italic; }
  .sign-name  {
    font-size: 11.5px; font-weight: 700; color: #1e293b;
    font-family: 'Georgia', serif; margin-top: 3px;
  }
  .sig-text {
    font-family: 'Dancing Script', 'Brush Script MT', 'Segoe Script', cursive;
  }
  .digital-badge {
    display: inline-block; background: #f0fdfa; border: 1px solid #0d9488;
    color: #0d9488; font-size: 8px; font-weight: 700; padding: 2px 8px;
    border-radius: 4px; margin-top: 4px; letter-spacing: 0.08em;
  }

  /* ── Subtle watermark ── */
  .watermark {
    position: fixed; top: 50%; left: 50%;
    transform: translate(-50%,-50%) rotate(-30deg);
    font-size: 64px; font-weight: 900;
    color: rgba(13,148,136,0.04);
    pointer-events: none; white-space: nowrap; z-index: 0;
  }
</style>
</head>
<body>
<div class="page">
  <div class="watermark">CITY HOSPITAL</div>

  <!-- Header -->
  <div class="header">
    <div class="logo-area">
      <div class="logo-circle">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm1 13h-2v-4H7v-2h4V5h2v4h4v2h-4v4z"/>
        </svg>
      </div>
      <div>
        <div class="hospital-name">City Hospital</div>
        <div class="hospital-sub">Department of Medical Services · Official Prescription</div>
      </div>
    </div>
    <div>
      <div class="rx-badge" style="margin-bottom:6px">HOSPITAL REPORT</div>
      <div class="header-right">
        <div>Date: <strong>${today}</strong></div>
        <div>Prescription: <strong>#${p.id}</strong></div>
      </div>
    </div>
  </div>

  <!-- Info Grid (single row, 4 columns) -->
  <div class="info-grid">
    <div class="info-box">
      <div class="info-label">Patient Name</div>
      <div class="info-val">${patientName}</div>
    </div>
    <div class="info-box">
      <div class="info-label">Patient Email</div>
      <div class="info-val" style="font-size:11px">${patientEmail}</div>
    </div>
    <div class="info-box">
      <div class="info-label">Prescribed By</div>
      <div class="info-val">${doctorLabel}</div>
    </div>
    <div class="info-box">
      <div class="info-label">Appointment ID</div>
      <div class="info-val">#${p.appointmentId}</div>
    </div>
  </div>

  <!-- Doctor's Notes -->
  <div class="section-heading">Doctor's Notes</div>
  <div class="notes-box">${p.notes || 'No additional notes provided.'}</div>

  <!-- Medicines -->
  <div class="section-heading">Prescribed Medicines</div>
  <table>
    <thead>
      <tr>
        <th style="width:36px">#</th>
        <th>Medicine Name</th>
        <th>Dosage</th>
        <th>Duration</th>
      </tr>
    </thead>
    <tbody>
      ${medicineRows || '<tr><td colspan="4" style="color:#94a3b8;font-style:italic;padding:10px">No medicines listed.</td></tr>'}
    </tbody>
  </table>

  <!-- Footer with digital signature -->
  <div class="footer">
    <div class="footer-note">
      ⚠ This is a digitally generated prescription issued by <strong>City Hospital</strong>.
      Do not administer medicines without the verification of a licensed physician.
      This document is valid only when accompanied by a verified digital signature.
    </div>
    <div class="sign-block">
      <div class="sign-svg-wrap">${signatureSvg}</div>
      <div class="sign-name">${doctorLabel}</div>
      <div class="sign-label">Authorised Digital Signature</div>
      <div class="digital-badge">✓ DIGITALLY SIGNED · CITY HOSPITAL</div>
    </div>
  </div>
</div>

<script>window.onload = () => window.print();</script>
</body>
</html>`;

  const w = window.open('', '_blank', 'width=850,height=1050');
  if (w) { w.document.write(html); w.document.close(); }
}

/* ── Status badge ───────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const map = {
    SCHEDULED:  { bg: '#dbeafe', color: '#1e40af' },
    COMPLETED:  { bg: '#dcfce7', color: '#166534' },
    CANCELLED:  { bg: '#fee2e2', color: '#991b1b' },
    REQUESTED:  { bg: '#fef9c3', color: '#854d0e' },
    REQUIRED:   { bg: '#ffe4e6', color: '#9f1239' },
  };
  const s = map[status] || { bg: '#f1f5f9', color: '#475569' };
  return (
    <span style={{ background: s.bg, color: s.color, padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 700 }}>
      {status}
    </span>
  );
}

/* ── Main Component ─────────────────────────────────────────────── */
export default function PatientDashboard() {
  const { user } = useContext(AuthContext);
  const [view, setView] = useState('appointments');
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [tests, setTests] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  // Track which tabs have already loaded (skip re-fetch unless forced)
  const loaded = useRef(new Set());

  // Fetch only the active tab's data; skip if already loaded unless force=true
  const load = useCallback(async (tab, force = false) => {
    if (!force && loaded.current.has(tab)) return;
    loaded.current.add(tab);
    try {
      if (tab === 'appointments') {
        const r = await fetch(`/api/patients/${user.id}/appointments/details`);
        if (r.ok) setAppointments(await r.json());
      } else if (tab === 'prescriptions') {
        const r = await fetch(`/api/patients/${user.id}/prescriptions`);
        if (r.ok) setPrescriptions(await r.json());
      } else if (tab === 'tests') {
        const r = await fetch(`/api/patients/${user.id}/tests`);
        if (r.ok) setTests(await r.json());
      } else if (tab === 'followups') {
        const r = await fetch(`/api/patients/${user.id}/followups`);
        if (r.ok) setFollowups(await r.json());
      } else if (tab === 'book') {
        const r = await fetch('/api/doctors');
        if (r.ok) setDoctors(await r.json());
      }
    } catch (e) { console.error(e); }
  }, [user.id]);

  // On mount: only load the default tab (appointments)
  useEffect(() => { load('appointments'); }, [load]);

  // Switch tab + lazy-load
  const switchTab = (tab) => {
    setMsg(''); setErr('');
    setView(tab);
    load(tab);
  };

  const requestAppointment = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const res = await fetch('/api/patients/appointments/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: user.id, doctorId: parseInt(selectedDoctor) }),
      });
      const data = await res.text();
      if (!res.ok) throw new Error(data);
      setMsg(data);
      setSelectedDoctor('');
      loaded.current.delete('appointments'); // invalidate cache
      load('appointments', true);
    } catch (e) { setErr(e.message); }
  };

  const cancelAppointment = async (apptId) => {
    if (!window.confirm(`Cancel appointment #${apptId}? This cannot be undone.`)) return;
    setCancellingId(apptId);
    setMsg(''); setErr('');
    try {
      const res = await fetch(`/api/patients/${user.id}/appointments/${apptId}`, { method: 'DELETE' });
      const data = await res.text();
      if (!res.ok) throw new Error(data);
      setMsg(data);
      load('appointments', true);
    } catch (e) { setErr(e.message); }
    finally { setCancellingId(null); }
  };

  return (
    <div>
      {/* Top nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Patient Dashboard</h2>
          <p style={{ margin: '4px 0 0', opacity: 0.7, fontSize: '14px' }}>Welcome, {user.name}</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className={`btn ${view === 'appointments' ? '' : 'btn-secondary'}`} onClick={() => switchTab('appointments')}>Appointments</button>
          <button className={`btn ${view === 'book' ? '' : 'btn-secondary'}`} onClick={() => switchTab('book')}>Book</button>
          <button className={`btn ${view === 'prescriptions' ? '' : 'btn-secondary'}`} onClick={() => switchTab('prescriptions')}>Prescriptions</button>
          <button className={`btn ${view === 'tests' ? '' : 'btn-secondary'}`} onClick={() => switchTab('tests')}>Tests</button>
          <button className={`btn ${view === 'followups' ? '' : 'btn-secondary'}`} onClick={() => switchTab('followups')}>Follow-ups</button>
        </div>
      </div>

      {/* Global messages */}
      {msg && <div style={{ background: 'var(--success)', color: 'white', padding: '10px 16px', borderRadius: '8px', marginBottom: '16px' }}>{msg}</div>}
      {err && <div style={{ background: 'var(--error)', color: 'white', padding: '10px 16px', borderRadius: '8px', marginBottom: '16px' }}>{err}</div>}

      {/* ── Appointments (with Cancel CRUD) ── */}
      {view === 'appointments' && (
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0 }}>Your Appointments</h3>
            <span style={{ fontSize: '13px', opacity: 0.6 }}>{appointments.length} total</span>
          </div>
          {appointments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', opacity: 0.6 }}>
              <div style={{ fontSize: '40px' }}>📅</div>
              <p>No appointments yet. Use the <strong>Book</strong> tab to request one.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Appt ID</th>
                  <th>Doctor</th>
                  <th>Status</th>
                  <th>Scheduled For</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map(a => (
                  <tr key={a.id}>
                    <td>#{a.id}</td>
                    <td>{a.doctorName ? `Dr. ${a.doctorName}` : `#${a.doctorId}`}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td>
                      {a.slotDate
                        ? `${a.slotDate} | ${a.startTime} – ${a.endTime}`
                        : <span style={{ opacity: 0.6 }}>Pending doctor approval</span>}
                    </td>
                    <td>
                      {a.status === 'REQUESTED' && (
                        <button
                          className="btn"
                          style={{ padding: '5px 12px', fontSize: '12px', background: '#ef4444', borderColor: '#ef4444' }}
                          onClick={() => cancelAppointment(a.id)}
                          disabled={cancellingId === a.id}
                        >
                          {cancellingId === a.id ? 'Cancelling…' : 'Cancel'}
                        </button>
                      )}
                      {a.status === 'CANCELLED' && <span style={{ fontSize: '12px', opacity: 0.5 }}>Cancelled</span>}
                      {(a.status === 'SCHEDULED' || a.status === 'COMPLETED') && (
                        <span style={{ fontSize: '12px', opacity: 0.5 }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p style={{ marginTop: '12px', fontSize: '12px', opacity: 0.6 }}>
            ℹ You can only cancel appointments that are still <strong>REQUESTED</strong> (not yet approved by the doctor).
          </p>
        </div>
      )}

      {/* ── Book ── */}
      {view === 'book' && (
        <div className="glass-card">
          <h3>Request New Appointment</h3>
          <form onSubmit={requestAppointment}>
            <div className="form-group">
              <label>Select Doctor</label>
              <select
                style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                value={selectedDoctor}
                onChange={e => setSelectedDoctor(e.target.value)}
                required
              >
                <option value="">-- Choose Doctor --</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>Dr. {d.name} ({d.email})</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn" disabled={!selectedDoctor} style={{ width: '100%' }}>
              Send Request
            </button>
          </form>
          <p style={{ marginTop: '10px', fontSize: '12px', opacity: 0.8 }}>
            You don't pick the date/time. The doctor approves your request by assigning an available slot.
          </p>
        </div>
      )}

      {/* ── Prescriptions (with Print) ── */}
      {view === 'prescriptions' && (
        <div className="glass-card">
          <h3>Your Prescriptions</h3>
          {prescriptions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', opacity: 0.6 }}>
              <div style={{ fontSize: '40px' }}>💊</div>
              <p>No prescriptions issued yet.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '16px' }}>
              {prescriptions.map(p => (
                <div key={p.id} style={{ border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px', padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <strong>Prescription #{p.id}</strong>
                      <span style={{ opacity: 0.6, marginLeft: '10px', fontSize: '13px' }}>(Appt #{p.appointmentId})</span>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', opacity: 0.7 }}>{p.createdAt ? new Date(p.createdAt).toLocaleString() : ''}</span>
                      <button
                        className="btn"
                        style={{ padding: '6px 14px', fontSize: '13px' }}
                        onClick={() => printPrescription(p, user.name, user.email)}
                      >
                        🖨 Print Report
                      </button>
                    </div>
                  </div>
                  <div style={{ marginTop: '10px' }}>
                    <span style={{ opacity: 0.7 }}>Doctor:</span> <strong>{p.doctorName ? `Dr. ${p.doctorName}` : `#${p.doctorId}`}</strong>
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <span style={{ opacity: 0.7 }}>Notes:</span> {p.notes}
                  </div>
                  <div style={{ marginTop: '12px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '6px', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Medicines</div>
                    <table style={{ fontSize: '13px' }}>
                      <thead>
                        <tr><th>#</th><th>Medicine</th><th>Dosage</th><th>Duration</th></tr>
                      </thead>
                      <tbody>
                        {(p.medicines || []).map((m, idx) => (
                          <tr key={`${p.id}-${idx}`}>
                            <td>{idx + 1}</td>
                            <td>{m.medicineName}</td>
                            <td>{m.dosage}</td>
                            <td>{m.durationDays} day(s)</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tests ── */}
      {view === 'tests' && (
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0 }}>Your Medical Tests</h3>
            <span style={{ fontSize: '13px', opacity: 0.6 }}>{tests.length} record(s)</span>
          </div>
          {tests.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', opacity: 0.6 }}>
              <div style={{ fontSize: '40px' }}>🧪</div>
              <p>No tests required yet. Your doctor will add tests here when needed.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {tests.map(t => (
                <div key={t.id} style={{
                  border: `1px solid ${t.status === 'COMPLETED' ? '#86efac' : '#fca5a5'}`,
                  borderLeft: `4px solid ${t.status === 'COMPLETED' ? '#22c55e' : '#ef4444'}`,
                  borderRadius: '10px', padding: '14px 16px',
                  background: t.status === 'COMPLETED' ? 'rgba(34,197,94,0.06)' : 'rgba(239,68,68,0.06)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <strong>Test — Appointment #{t.appointmentId}</strong>
                      <span style={{ marginLeft: '10px' }}><StatusBadge status={t.status} /></span>
                    </div>
                    <div style={{ fontSize: '12px', opacity: 0.7 }}>
                      {t.createdAt ? `Requested: ${new Date(t.createdAt).toLocaleDateString()}` : ''}
                      {t.completedAt ? ` · Completed: ${new Date(t.completedAt).toLocaleDateString()}` : ''}
                    </div>
                  </div>
                  <div style={{ marginTop: '8px', fontSize: '14px', display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
                    <div><span style={{ opacity: 0.7 }}>Doctor:</span> <strong>{t.doctorName ? `Dr. ${t.doctorName}` : `#${t.doctorId}`}</strong></div>
                    {t.notes && <div><span style={{ opacity: 0.7 }}>Notes:</span> {t.notes}</div>}
                  </div>
                  {t.status === 'REQUIRED' && (
                    <div style={{ marginTop: '10px', fontSize: '12px', background: '#fef2f2', color: '#991b1b', padding: '7px 12px', borderRadius: '6px' }}>
                      ⚠ This test is <strong>pending</strong>. Please complete it — your doctor cannot prescribe until it is done.
                    </div>
                  )}
                  {t.status === 'COMPLETED' && (
                    <div style={{ marginTop: '10px', fontSize: '12px', background: '#f0fdf4', color: '#166534', padding: '7px 12px', borderRadius: '6px' }}>
                      ✅ Test completed. Your doctor can now issue a prescription.
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          <p style={{ marginTop: '14px', fontSize: '12px', opacity: 0.6 }}>
            If a test is REQUIRED, the doctor can only issue a prescription after it is marked as COMPLETED.
          </p>
        </div>
      )}

      {/* ── Follow-ups ── */}
      {view === 'followups' && (
        <div className="glass-card">
          <h3>Your Follow-ups</h3>
          {followups.length === 0 ? <p>No follow-ups scheduled.</p> : (
            <table>
              <thead>
                <tr><th>Due Date</th><th>Doctor</th><th>Appt</th><th>Days After</th><th>Status</th></tr>
              </thead>
              <tbody>
                {followups.map(f => (
                  <tr key={f.id}>
                    <td>{f.dueDate}</td>
                    <td>{f.doctorName ? `Dr. ${f.doctorName}` : `#${f.doctorId}`}</td>
                    <td>#{f.appointmentId}</td>
                    <td>{f.daysAfter} days</td>
                    <td><StatusBadge status={f.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
