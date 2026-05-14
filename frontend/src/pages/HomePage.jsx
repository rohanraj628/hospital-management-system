import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/* ─── helpers ─────────────────────────────────────────────────── */
const today = new Date();

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function firstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay(); // 0=Sun
}

function isoDate(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

/* ─── Stat Card ───────────────────────────────────────────────── */
function StatCard({ icon, label, value, color, sub }) {
  return (
    <div style={{
      background: `linear-gradient(135deg, ${color}18, ${color}08)`,
      border: `1px solid ${color}30`,
      borderRadius: '16px',
      padding: '20px 22px',
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      transition: 'transform 0.2s, box-shadow 0.2s',
      cursor: 'default',
    }}
    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${color}20`; }}
    onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '28px' }}>{icon}</span>
        <span style={{
          background: `${color}20`, color, fontWeight: 800, fontSize: '11px',
          padding: '2px 8px', borderRadius: '20px', letterSpacing: '0.05em',
        }}>{sub}</span>
      </div>
      <div style={{ fontSize: '32px', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
        {value ?? <span style={{ opacity: 0.3, fontSize: '20px' }}>—</span>}
      </div>
      <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>{label}</div>
    </div>
  );
}

/* ─── Calendar ────────────────────────────────────────────────── */
function Calendar({ events, role }) {
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState(null);

  const totalDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  // Build a map: "YYYY-MM-DD" -> [events]
  const eventMap = {};
  events.forEach(ev => {
    const key = ev.date;
    if (!key) return;
    if (!eventMap[key]) eventMap[key] = [];
    eventMap[key].push(ev);
  });

  const prev = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
    setSelected(null);
  };
  const next = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
    setSelected(null);
  };

  const todayStr = isoDate(today.getFullYear(), today.getMonth(), today.getDate());

  const cells = [];
  // Empty leading cells
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(d);

  const selectedEvents = selected ? (eventMap[selected] || []) : [];

  const DOT_COLOR = {
    SCHEDULED:  '#3b82f6',
    COMPLETED:  '#22c55e',
    CANCELLED:  '#ef4444',
    REQUESTED:  '#f59e0b',
    AVAILABLE:  '#0d9488',
    BOOKED:     '#8b5cf6',
  };

  return (
    <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #0f766e, #0d9488)',
        padding: '18px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        color: 'white',
      }}>
        <button onClick={prev} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 800, fontSize: '18px' }}>{MONTH_NAMES[month]} {year}</div>
          <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '2px' }}>
            {role === 'DOCTOR' ? '🩺 Your slots & appointments' : '📅 Your appointments & follow-ups'}
          </div>
        </div>
        <button onClick={next} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>
      </div>

      <div style={{ padding: '16px 20px' }}>
        {/* Day labels */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', marginBottom: '8px', gap: '2px' }}>
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
            <div key={d} style={{ textAlign: 'center', fontSize: '11px', fontWeight: 700, color: '#94a3b8', padding: '4px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{d}</div>
          ))}
        </div>

        {/* Day cells */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '2px' }}>
          {cells.map((day, idx) => {
            if (!day) return <div key={`e-${idx}`} />;
            const dateStr = isoDate(year, month, day);
            const dayEvents = eventMap[dateStr] || [];
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selected;
            const hasDot = dayEvents.length > 0;

            return (
              <div
                key={dateStr}
                onClick={() => setSelected(isSelected ? null : dateStr)}
                style={{
                  textAlign: 'center',
                  padding: '8px 4px',
                  borderRadius: '10px',
                  cursor: hasDot ? 'pointer' : 'default',
                  background: isSelected
                    ? 'linear-gradient(135deg, #0f766e, #0d9488)'
                    : isToday
                    ? '#f0fdfa'
                    : hasDot ? 'rgba(13,148,136,0.06)' : 'transparent',
                  border: isToday && !isSelected ? '2px solid #0d9488' : '2px solid transparent',
                  position: 'relative',
                  transition: 'all 0.15s ease',
                  userSelect: 'none',
                }}
              >
                <div style={{
                  fontSize: '13px',
                  fontWeight: isToday || isSelected ? 700 : 400,
                  color: isSelected ? 'white' : isToday ? '#0f766e' : '#1e293b',
                }}>
                  {day}
                </div>
                {hasDot && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '2px', marginTop: '3px', flexWrap: 'wrap' }}>
                    {dayEvents.slice(0, 3).map((ev, i) => (
                      <div key={i} style={{
                        width: '6px', height: '6px', borderRadius: '50%',
                        background: isSelected ? 'rgba(255,255,255,0.8)' : (DOT_COLOR[ev.status] || '#0d9488'),
                        flexShrink: 0,
                      }} />
                    ))}
                    {dayEvents.length > 3 && (
                      <div style={{ fontSize: '8px', color: isSelected ? 'rgba(255,255,255,0.8)' : '#94a3b8' }}>+{dayEvents.length - 3}</div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected day detail panel */}
        {selected && (
          <div style={{
            marginTop: '16px',
            borderTop: '1px solid #e2e8f0',
            paddingTop: '14px',
            animation: 'fadeIn 0.2s ease',
          }}>
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '10px', color: '#0f766e' }}>
              📋 {new Date(selected + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
            {selectedEvents.length === 0 ? (
              <div style={{ fontSize: '13px', color: '#94a3b8', textAlign: 'center', padding: '12px' }}>No events on this day.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selectedEvents.map((ev, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    background: '#f8fafc', borderRadius: '10px', padding: '10px 14px',
                    borderLeft: `4px solid ${DOT_COLOR[ev.status] || '#0d9488'}`,
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '13px' }}>{ev.title}</div>
                      {ev.time && <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>🕐 {ev.time}</div>}
                    </div>
                    <span style={{
                      background: `${DOT_COLOR[ev.status] || '#0d9488'}20`,
                      color: DOT_COLOR[ev.status] || '#0d9488',
                      fontSize: '11px', fontWeight: 700,
                      padding: '2px 8px', borderRadius: '10px',
                    }}>{ev.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Legend */}
        <div style={{ marginTop: '14px', display: 'flex', gap: '12px', flexWrap: 'wrap', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
          {Object.entries(DOT_COLOR).map(([status, color]) => (
            <div key={status} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#64748b' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
              {status}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Patient Home ─────────────────────────────────────────────── */
function PatientHome({ user }) {
  const [stats, setStats] = useState({});
  const [calEvents, setCalEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [apptRes, rxRes, testRes, fuRes] = await Promise.allSettled([
          fetch(`/api/patients/${user.id}/appointments/details`),
          fetch(`/api/patients/${user.id}/prescriptions`),
          fetch(`/api/patients/${user.id}/tests`),
          fetch(`/api/patients/${user.id}/followups`),
        ]);

        const appts    = apptRes.status === 'fulfilled' && apptRes.value.ok ? await apptRes.value.json() : [];
        const rxs      = rxRes.status === 'fulfilled' && rxRes.value.ok ? await rxRes.value.json() : [];
        const tests    = testRes.status === 'fulfilled' && testRes.value.ok ? await testRes.value.json() : [];
        const followups = fuRes.status === 'fulfilled' && fuRes.value.ok ? await fuRes.value.json() : [];

        setStats({
          total: appts.length,
          scheduled: appts.filter(a => a.status === 'SCHEDULED').length,
          completed: appts.filter(a => a.status === 'COMPLETED').length,
          requested: appts.filter(a => a.status === 'REQUESTED').length,
          prescriptions: rxs.length,
          pendingTests: tests.filter(t => t.status === 'REQUIRED').length,
          followups: followups.length,
          upcoming: appts.filter(a => a.status === 'SCHEDULED' && a.slotDate && a.slotDate >= new Date().toISOString().split('T')[0]).length,
        });

        // Build calendar events
        const events = [];
        appts.forEach(a => {
          if (a.slotDate) {
            events.push({
              date: a.slotDate,
              title: `Appt #${a.id} — Dr. ${a.doctorName || a.doctorId}`,
              time: a.startTime ? `${a.startTime} – ${a.endTime}` : null,
              status: a.status,
            });
          }
        });
        followups.forEach(f => {
          if (f.dueDate) {
            events.push({
              date: f.dueDate,
              title: `Follow-up — Dr. ${f.doctorName || f.doctorId}`,
              time: null,
              status: f.status || 'SCHEDULED',
            });
          }
        });
        setCalEvents(events);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user.id]);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '200px', opacity: 0.5 }}>
      <div style={{ fontSize: '14px' }}>Loading your dashboard…</div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Welcome */}
      <div style={{
        background: 'linear-gradient(135deg, #0f766e 0%, #0369a1 100%)',
        borderRadius: '20px',
        padding: '28px 32px',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div>
          <div style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>
            👋 Welcome back, {user.name.split(' ')[0]}!
          </div>
          <div style={{ opacity: 0.85, fontSize: '14px' }}>
            Here's a snapshot of your health journey at City Hospital.
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {stats.upcoming > 0 && (
            <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '12px', padding: '10px 18px', textAlign: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: '22px' }}>{stats.upcoming}</div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>Upcoming</div>
            </div>
          )}
          {stats.pendingTests > 0 && (
            <div style={{ background: 'rgba(239,68,68,0.3)', borderRadius: '12px', padding: '10px 18px', textAlign: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: '22px' }}>{stats.pendingTests}</div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>Tests Pending</div>
            </div>
          )}
        </div>
      </div>

      {/* Stats Matrix */}
      <div>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
          📊 Overview
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px' }}>
          <StatCard icon="📅" label="Total Appointments" value={stats.total} color="#0d9488" sub="ALL TIME" />
          <StatCard icon="🕐" label="Requested" value={stats.requested} color="#f59e0b" sub="PENDING" />
          <StatCard icon="✅" label="Scheduled" value={stats.scheduled} color="#3b82f6" sub="CONFIRMED" />
          <StatCard icon="🏁" label="Completed" value={stats.completed} color="#22c55e" sub="DONE" />
          <StatCard icon="💊" label="Prescriptions" value={stats.prescriptions} color="#8b5cf6" sub="ISSUED" />
          <StatCard icon="🧪" label="Pending Tests" value={stats.pendingTests} color="#ef4444" sub="ACTION NEEDED" />
          <StatCard icon="🔁" label="Follow-ups" value={stats.followups} color="#06b6d4" sub="SCHEDULED" />
        </div>
      </div>

      {/* Calendar */}
      <div>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
          🗓️ Your Calendar
        </div>
        <Calendar events={calEvents} role="PATIENT" />
      </div>
    </div>
  );
}

/* ─── Doctor Home ──────────────────────────────────────────────── */
function DoctorHome({ user }) {
  const [stats, setStats] = useState({});
  const [calEvents, setCalEvents] = useState([]);
  const [allAppts, setAllAppts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');
  const [actionErr, setActionErr] = useState('');
  const [completing, setCompleting] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const from = new Date().toISOString().split('T')[0];
      const to = new Date(); to.setDate(to.getDate() + 60);
      const toStr = to.toISOString().split('T')[0];

      try {
        const [apptRes, slotRes, rxRes, testRes, fuRes] = await Promise.allSettled([
          fetch(`/api/doctors/${user.id}/appointments/details`),
          fetch(`/api/doctors/${user.id}/slots?from=${from}&to=${toStr}`),
          fetch(`/api/doctors/${user.id}/prescriptions`),
          fetch(`/api/doctors/${user.id}/tests`),
          fetch(`/api/doctors/${user.id}/followups`),
        ]);

        const appts    = apptRes.status === 'fulfilled' && apptRes.value.ok ? await apptRes.value.json() : [];
        const slots    = slotRes.status === 'fulfilled' && slotRes.value.ok ? await slotRes.value.json() : [];
        const rxs      = rxRes.status === 'fulfilled' && rxRes.value.ok ? await rxRes.value.json() : [];
        const tests    = testRes.status === 'fulfilled' && testRes.value.ok ? await testRes.value.json() : [];
        const followups = fuRes.status === 'fulfilled' && fuRes.value.ok ? await fuRes.value.json() : [];

        setStats({
          totalAppts: appts.length,
          requested: appts.filter(a => a.status === 'REQUESTED').length,
          scheduled: appts.filter(a => a.status === 'SCHEDULED').length,
          completed: appts.filter(a => a.status === 'COMPLETED').length,
          availableSlots: slots.filter(s => !s.isBooked).length,
          bookedSlots: slots.filter(s => s.isBooked).length,
          totalSlots: slots.length,
          prescriptions: rxs.length,
          pendingTests: tests.filter(t => t.status === 'REQUIRED').length,
          followups: followups.length,
        });

        // Calendar events
        const events = [];
        slots.forEach(s => {
          events.push({
            date: s.slotDate,
            title: s.isBooked ? `Booked Slot` : `Available Slot`,
            time: `${s.startTime} – ${s.endTime}`,
            status: s.isBooked ? 'BOOKED' : 'AVAILABLE',
          });
        });
        appts.forEach(a => {
          if (a.slotDate) {
            events.push({
              date: a.slotDate,
              title: `Appt #${a.id} — ${a.patientName || `Patient #${a.patientId}`}`,
              time: a.startTime ? `${a.startTime} – ${a.endTime}` : null,
              status: a.status,
            });
          }
        });
        followups.forEach(f => {
          if (f.dueDate) {
            events.push({
              date: f.dueDate,
              title: `Follow-up — ${f.patientName || `Patient #${f.patientId}`}`,
              time: null,
              status: f.status || 'SCHEDULED',
            });
          }
        });
        setAllAppts(appts);
        setCalEvents(events);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user.id]);

  const completeAppointment = async (apptId) => {
    setActionMsg(''); setActionErr('');
    setCompleting(apptId);
    try {
      const res = await fetch(`/api/doctors/${user.id}/appointments/${apptId}/complete`, { method: 'POST' });
      const t = await res.text();
      if (!res.ok) throw new Error(t || 'Failed to mark as completed');
      setActionMsg(`Appointment #${apptId} marked as completed!`);
      // Update local state immediately
      setAllAppts(prev => prev.map(a => a.id === apptId ? { ...a, status: 'COMPLETED' } : a));
      setStats(prev => ({
        ...prev,
        scheduled: Math.max(0, (prev.scheduled || 0) - 1),
        completed: (prev.completed || 0) + 1,
      }));
      setTimeout(() => setActionMsg(''), 4000);
    } catch (e) {
      setActionErr(e.message);
      setTimeout(() => setActionErr(''), 4000);
    } finally {
      setCompleting(null);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '200px', opacity: 0.5 }}>
      <div style={{ fontSize: '14px' }}>Loading your dashboard…</div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Welcome */}
      <div style={{
        background: 'linear-gradient(135deg, #1e40af 0%, #0f766e 100%)',
        borderRadius: '20px',
        padding: '28px 32px',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div>
          <div style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>
            🩺 Good day, Dr. {user.name.split(' ')[0]}!
          </div>
          <div style={{ opacity: 0.85, fontSize: '14px' }}>
            Manage your patients and schedule at City Hospital.
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {stats.requested > 0 && (
            <div style={{ background: 'rgba(245,158,11,0.35)', borderRadius: '12px', padding: '10px 18px', textAlign: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: '22px' }}>{stats.requested}</div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>Awaiting Approval</div>
            </div>
          )}
          <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '12px', padding: '10px 18px', textAlign: 'center' }}>
            <div style={{ fontWeight: 800, fontSize: '22px' }}>{stats.availableSlots}</div>
            <div style={{ fontSize: '12px', opacity: 0.85 }}>Open Slots</div>
          </div>
        </div>
      </div>

      {/* Stats Matrix */}
      <div>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
          📊 Practice Overview
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px' }}>
          <StatCard icon="📋" label="Total Appointments" value={stats.totalAppts} color="#0d9488" sub="ALL TIME" />
          <StatCard icon="⏳" label="Needs Approval" value={stats.requested} color="#f59e0b" sub="REQUESTED" />
          <StatCard icon="📆" label="Scheduled" value={stats.scheduled} color="#3b82f6" sub="CONFIRMED" />
          <StatCard icon="✅" label="Completed" value={stats.completed} color="#22c55e" sub="ATTENDED" />
          <StatCard icon="🟢" label="Available Slots" value={stats.availableSlots} color="#0d9488" sub="OPEN" />
          <StatCard icon="🔒" label="Booked Slots" value={stats.bookedSlots} color="#8b5cf6" sub="TAKEN" />
          <StatCard icon="💊" label="Prescriptions" value={stats.prescriptions} color="#0369a1" sub="ISSUED" />
          <StatCard icon="🧪" label="Pending Tests" value={stats.pendingTests} color="#ef4444" sub="ACTION NEEDED" />
          <StatCard icon="🔁" label="Follow-ups" value={stats.followups} color="#06b6d4" sub="DUE" />
        </div>
      </div>

      {/* ── Needs Attention Panel ── */}
      {(() => {
        const scheduled = allAppts.filter(a => a.status === 'SCHEDULED');
        const requested = allAppts.filter(a => a.status === 'REQUESTED');
        const hasActions = scheduled.length > 0 || requested.length > 0;
        if (!hasActions) return null;
        return (
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
              ⚡ Needs Attention
            </div>

            {/* Feedback messages */}
            {actionMsg && (
              <div style={{ background: '#22c55e', color: 'white', padding: '10px 16px', borderRadius: '10px', marginBottom: '12px', fontWeight: 500, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                ✅ {actionMsg}
              </div>
            )}
            {actionErr && (
              <div style={{ background: '#ef4444', color: 'white', padding: '10px 16px', borderRadius: '10px', marginBottom: '12px', fontWeight: 500, fontSize: '14px' }}>
                ⚠ {actionErr}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {/* SCHEDULED — can be marked completed */}
              {scheduled.map(a => (
                <div key={a.id} style={{
                  background: 'white',
                  border: '1px solid #bfdbfe',
                  borderLeft: '5px solid #3b82f6',
                  borderRadius: '14px',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                  boxShadow: '0 2px 8px rgba(59,130,246,0.08)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                    <div style={{ background: '#eff6ff', borderRadius: '10px', padding: '8px 12px', textAlign: 'center', minWidth: '56px' }}>
                      <div style={{ fontSize: '18px', fontWeight: 800, color: '#1d4ed8' }}>#{a.id}</div>
                      <div style={{ fontSize: '10px', color: '#3b82f6', fontWeight: 600 }}>APPT</div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '15px', color: '#1e293b' }}>
                        👤 {a.patientName || `Patient #${a.patientId}`}
                      </div>
                      <div style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>
                        🕐 {a.slotDate} &nbsp;|&nbsp; {a.startTime} – {a.endTime}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ background: '#dbeafe', color: '#1e40af', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '20px' }}>SCHEDULED</span>
                    <button
                      onClick={() => completeAppointment(a.id)}
                      disabled={completing === a.id}
                      style={{
                        background: completing === a.id
                          ? '#e2e8f0'
                          : 'linear-gradient(135deg, #22c55e, #16a34a)',
                        color: completing === a.id ? '#94a3b8' : 'white',
                        border: 'none',
                        padding: '9px 18px',
                        borderRadius: '9px',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: completing === a.id ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: completing === a.id ? 'none' : '0 2px 8px rgba(34,197,94,0.35)',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={e => { if (completing !== a.id) e.currentTarget.style.transform = 'translateY(-1px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = ''; }}
                    >
                      {completing === a.id ? '⏳ Marking…' : '✅ Mark as Completed'}
                    </button>
                  </div>
                </div>
              ))}

              {/* REQUESTED — informational only, go to dashboard to approve */}
              {requested.map(a => (
                <div key={a.id} style={{
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  borderLeft: '5px solid #f59e0b',
                  borderRadius: '14px',
                  padding: '14px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ background: '#fef3c7', borderRadius: '10px', padding: '8px 12px', textAlign: 'center', minWidth: '56px' }}>
                      <div style={{ fontSize: '18px', fontWeight: 800, color: '#d97706' }}>#{a.id}</div>
                      <div style={{ fontSize: '10px', color: '#f59e0b', fontWeight: 600 }}>APPT</div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '15px', color: '#92400e' }}>
                        👤 {a.patientName || `Patient #${a.patientId}`}
                      </div>
                      <div style={{ fontSize: '13px', color: '#b45309', marginTop: '2px' }}>⏳ Awaiting your approval — go to My Dashboard to assign a slot</div>
                    </div>
                  </div>
                  <span style={{ background: '#fde68a', color: '#92400e', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '20px' }}>REQUESTED</span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Calendar */}
      <div>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
          🗓️ Schedule Calendar
        </div>
        <Calendar events={calEvents} role="DOCTOR" />
      </div>
    </div>
  );
}

/* ─── Main Export ──────────────────────────────────────────────── */
export default function HomePage() {
  const { user } = useContext(AuthContext);

  if (!user) return null;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      {user.role === 'PATIENT' ? <PatientHome user={user} /> : <DoctorHome user={user} />}
    </div>
  );
}
