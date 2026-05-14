import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function DoctorDashboard() {
  const { user } = useContext(AuthContext);
  const [view, setView] = useState('appointments'); // appointments | schedule | prescription | myPrescriptions
  
  // Schedule state
  const [slots, setSlots] = useState([]);
  const [slotDate, setSlotDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [editingSlotId, setEditingSlotId] = useState(null);
  
  // Appointments state
  const [appointments, setAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [approvingApptId, setApprovingApptId] = useState('');
  const [approveSlotId, setApproveSlotId] = useState('');
  const [tests, setTests] = useState([]);
  const [followups, setFollowups] = useState([]);
  
  // My prescriptions state
  const [myPrescriptions, setMyPrescriptions] = useState([]);
  
  // Prescription state
  const [medicines, setMedicines] = useState([]);
  const [selectedApptId, setSelectedApptId] = useState('');
  const [patientId, setPatientId] = useState('');
  const [notes, setNotes] = useState('');
  const [prescriptions, setPrescriptions] = useState([{ medicineId: '', dosage: '', durationDays: 1 }]);

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    fetchSlots();
    fetchAppointments();
    fetchMedicines();
    fetchMyPrescriptions();
    fetchTests();
    fetchFollowups();
  }, []);

  const fetchSlots = async () => {
    const from = new Date().toISOString().split('T')[0];
    const to = new Date();
    to.setDate(to.getDate() + 30);
    const toStr = to.toISOString().split('T')[0];
    try {
      const res = await fetch(`/api/doctors/${user.id}/slots?from=${from}&to=${toStr}`);
      if (res.ok) setSlots(await res.json());
    } catch(e) {}
  };

  const fetchAppointments = async () => {
    try {
      setLoadingAppointments(true);
      const res = await fetch(`/api/doctors/${user.id}/appointments/details`);
      if (res.ok) setAppointments(await res.json());
    } catch(e) {} finally {
      setLoadingAppointments(false);
    }
  };

  const fetchMedicines = async () => {
    try {
      const res = await fetch('/api/medicines');
      if (res.ok) setMedicines(await res.json());
    } catch(e) {}
  };

  const fetchMyPrescriptions = async () => {
    try {
      const res = await fetch(`/api/doctors/${user.id}/prescriptions`);
      if (res.ok) setMyPrescriptions(await res.json());
    } catch (e) {}
  };

  const fetchTests = async () => {
    try {
      const res = await fetch(`/api/doctors/${user.id}/tests`);
      if (res.ok) setTests(await res.json());
    } catch (e) {}
  };

  const fetchFollowups = async () => {
    try {
      const res = await fetch(`/api/doctors/${user.id}/followups`);
      if (res.ok) setFollowups(await res.json());
    } catch (e) {}
  };

  const submitSlot = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const url = editingSlotId 
        ? `/api/doctors/${user.id}/slots/${editingSlotId}`
        : `/api/doctors/${user.id}/slots`;
      const res = await fetch(url, {
        method: editingSlotId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctorId: user.id, slotDate, startTime, endTime, isBooked: false })
      });
      const t = await res.text();
      if (!res.ok) throw new Error(t || 'Failed to save slot');
      fetchSlots();
      setMsg(editingSlotId ? 'Slot updated successfully' : 'Slot added successfully');
      setEditingSlotId(null);
      setSlotDate('');
      setStartTime('');
      setEndTime('');
      setTimeout(() => setMsg(''), 3000);
    } catch(e) {
      setErr(e.message);
    }
  };

  const editSlot = (slot) => {
    setEditingSlotId(slot.id);
    setSlotDate(slot.slotDate);
    setStartTime(slot.startTime);
    setEndTime(slot.endTime);
  };

  const cancelEdit = () => {
    setEditingSlotId(null);
    setSlotDate('');
    setStartTime('');
    setEndTime('');
  };

  const deleteSlot = async (slotId) => {
    if (!window.confirm("Are you sure you want to delete this slot?")) return;
    setMsg(''); setErr('');
    try {
      const res = await fetch(`/api/doctors/${user.id}/slots/${slotId}`, {
        method: 'DELETE',
      });
      const t = await res.text();
      if (!res.ok) throw new Error(t || 'Failed to delete slot');
      fetchSlots();
      setMsg('Slot deleted successfully');
      setTimeout(() => setMsg(''), 3000);
    } catch(e) {
      setErr(e.message);
    }
  };

  const handlePrescribeClick = (appt) => {
    setMsg(''); setErr('');
    if (appt.status !== 'COMPLETED') {
      setErr('Please mark the appointment as attended (COMPLETED) before prescribing.');
      return;
    }
    const test = tests.find(t => t.appointmentId === appt.id);
    if (test && test.status !== 'COMPLETED') {
      setErr('Test is REQUIRED and must be marked COMPLETED before prescribing.');
      return;
    }
    setSelectedApptId(appt.id);
    setPatientId(appt.patientId);
    setNotes('');
    setPrescriptions([{ medicineId: '', dosage: '', durationDays: 1 }]);
    setView('prescription');
  };

  const openApprove = (appt) => {
    setMsg(''); setErr('');
    setApprovingApptId(appt.id);
    setApproveSlotId('');
  };

  const approveAppointment = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const res = await fetch(`/api/doctors/${user.id}/appointments/${approvingApptId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotId: parseInt(approveSlotId) })
      });
      const t = await res.text();
      if (!res.ok) throw new Error(t || 'Failed to approve appointment');
      setMsg(t);
      setApprovingApptId('');
      setApproveSlotId('');
      fetchAppointments();
      fetchSlots();
      setTimeout(() => setMsg(''), 3000);
    } catch (e2) {
      setErr(e2.message);
    }
  };

  const completeAppointment = async (apptId) => {
    setMsg(''); setErr('');
    try {
      const res = await fetch(`/api/doctors/${user.id}/appointments/${apptId}/complete`, { method: 'POST' });
      const t = await res.text();
      if (!res.ok) throw new Error(t || 'Failed to complete appointment');
      setMsg(t);
      fetchAppointments();
      fetchTests();
      fetchFollowups();
      setTimeout(() => setMsg(''), 3000);
    } catch (e) {
      setErr(e.message);
    }
  };

  const requireTest = async (apptId) => {
    setMsg(''); setErr('');
    try {
      const res = await fetch(`/api/doctors/${user.id}/appointments/${apptId}/tests/require`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: 'Test required' })
      });
      const t = await res.text();
      if (!res.ok) throw new Error(t || 'Failed to require test');
      setMsg(t);
      fetchTests();
      setTimeout(() => setMsg(''), 3000);
    } catch (e) {
      setErr(e.message);
    }
  };

  const markTestCompleted = async (apptId) => {
    setMsg(''); setErr('');
    try {
      const res = await fetch(`/api/doctors/${user.id}/appointments/${apptId}/tests/complete`, { method: 'POST' });
      const t = await res.text();
      if (!res.ok) throw new Error(t || 'Failed to complete test');
      setMsg(t);
      fetchTests();
      setTimeout(() => setMsg(''), 3000);
    } catch (e) {
      setErr(e.message);
    }
  };

  const scheduleFollowup = async (apptId, daysAfter) => {
    setMsg(''); setErr('');
    try {
      const res = await fetch(`/api/doctors/${user.id}/appointments/${apptId}/followups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ daysAfter })
      });
      const t = await res.text();
      if (!res.ok) throw new Error(t || 'Failed to schedule follow-up');
      setMsg(t);
      fetchFollowups();
      setTimeout(() => setMsg(''), 3000);
    } catch (e) {
      setErr(e.message);
    }
  };

  const submitPrescription = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const res = await fetch(`/api/doctors/${user.id}/prescriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: selectedApptId,
          doctorId: user.id,
          patientId: patientId,
          notes,
          medicines: prescriptions.map(p => ({ medicineId: parseInt(p.medicineId), dosage: p.dosage, durationDays: parseInt(p.durationDays) }))
        })
      });
      const t = await res.text();
      if (!res.ok) throw new Error(t || 'Failed to save prescription');
      setMsg(t || 'Prescription saved!');
      setTimeout(() => setMsg(''), 3000);
      setView('appointments');
      fetchMyPrescriptions();
      fetchTests();
      fetchFollowups();
    } catch(e) {
      setErr(e.message);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2>Doctor Dashboard</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className={`btn ${view === 'appointments' ? '' : 'btn-secondary'}`} onClick={() => { setView('appointments'); fetchAppointments(); }}>Appointments</button>
          <button className={`btn ${view === 'schedule' ? '' : 'btn-secondary'}`} onClick={() => { setView('schedule'); fetchSlots(); }}>Schedule</button>
          <button className={`btn ${view === 'myPrescriptions' ? '' : 'btn-secondary'}`} onClick={() => { setView('myPrescriptions'); fetchMyPrescriptions(); }}>Prescriptions</button>
          <button className={`btn ${view === 'tests' ? '' : 'btn-secondary'}`} onClick={() => { setView('tests'); fetchTests(); }}>Tests</button>
          <button className={`btn ${view === 'followups' ? '' : 'btn-secondary'}`} onClick={() => { setView('followups'); fetchFollowups(); }}>Follow-ups</button>
        </div>
      </div>
      
      {msg && <div style={{ background: 'var(--success)', color: 'white', padding: '10px', borderRadius: '6px', marginBottom: '16px' }}>{msg}</div>}
      {err && <div style={{ background: 'var(--error)', color: 'white', padding: '10px', borderRadius: '6px', marginBottom: '16px' }}>{err}</div>}

      {view === 'appointments' && (
        <div className="glass-card">
          <h3>Your Appointments</h3>
          {loadingAppointments ? <p>Loading...</p> : appointments.length === 0 ? <p>No appointments found.</p> : (
            <table>
              <thead>
                <tr>
                  <th>Appt ID</th>
                  <th>Patient</th>
                  <th>Scheduled For</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map(a => (
                  <tr key={a.id}>
                    <td>#{a.id}</td>
                    <td>{a.patientName || a.patientId}</td>
                    <td>
                      {a.slotDate ? (
                        <span>{a.slotDate} | {a.startTime} - {a.endTime}</span>
                      ) : (
                        <span style={{ opacity: 0.8 }}>Not scheduled yet</span>
                      )}
                    </td>
                    <td>{a.status}</td>
                    <td>
                      {a.status === 'REQUESTED' && (
                        <button
                          className="btn"
                          style={{ padding: '6px 12px', fontSize: '12px', marginRight: '8px' }}
                          onClick={() => openApprove(a)}
                        >
                          Approve
                        </button>
                      )}
                      {a.status === 'SCHEDULED' && (
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '12px', marginRight: '8px' }}
                          onClick={() => completeAppointment(a.id)}
                        >
                          Mark Attended
                        </button>
                      )}
                      {a.status === 'COMPLETED' && !tests.find(t => t.appointmentId === a.id) && (
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '12px', marginRight: '8px' }}
                          onClick={() => requireTest(a.id)}
                        >
                          Require Test
                        </button>
                      )}
                      {a.status === 'COMPLETED' && tests.find(t => t.appointmentId === a.id && t.status === 'REQUIRED') && (
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '12px', marginRight: '8px' }}
                          onClick={() => markTestCompleted(a.id)}
                        >
                          Mark Test Completed
                        </button>
                      )}
                      {a.status === 'COMPLETED' && (
                        <>
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '6px 12px', fontSize: '12px', marginRight: '8px' }}
                            onClick={() => scheduleFollowup(a.id, 15)}
                          >
                            Follow-up +15d
                          </button>
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '6px 12px', fontSize: '12px', marginRight: '8px' }}
                            onClick={() => scheduleFollowup(a.id, 30)}
                          >
                            Follow-up +30d
                          </button>
                        </>
                      )}
                      <button className="btn" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handlePrescribeClick(a)}>
                        Write Prescription
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p style={{ marginTop: '12px', fontSize: '12px', opacity: 0.8 }}>
            Prescriptions are only allowed after you mark an appointment as attended (COMPLETED).
          </p>

          {approvingApptId && (
            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.12)' }}>
              <h4>Approve Appointment #{approvingApptId}</h4>
              <form onSubmit={approveAppointment} style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <select
                  style={{ minWidth: '280px', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  value={approveSlotId}
                  onChange={(e) => setApproveSlotId(e.target.value)}
                  required
                >
                  <option value="">-- Choose Slot --</option>
                  {slots.filter(s => !s.isBooked).map(s => (
                    <option key={s.id} value={s.id}>{s.slotDate} | {s.startTime} - {s.endTime}</option>
                  ))}
                </select>
                <button className="btn" type="submit" disabled={!approveSlotId}>Approve & Schedule</button>
                <button className="btn btn-secondary" type="button" onClick={() => { setApprovingApptId(''); setApproveSlotId(''); }}>
                  Cancel
                </button>
              </form>
              <p style={{ marginTop: '8px', fontSize: '12px', opacity: 0.8 }}>
                Patient does not select a date. You approve by assigning one of your available slots.
              </p>
            </div>
          )}
        </div>
      )}

      {view === 'schedule' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div className="glass-card">
            <h3>{editingSlotId ? 'Update Slot' : 'Add New Slot'}</h3>
            <form onSubmit={submitSlot}>
              <div className="form-group">
                <label>Date</label>
                <input type="date" required value={slotDate} onChange={e => setSlotDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="form-group">
                <label>Start Time</label>
                <input type="time" required value={startTime} onChange={e => setStartTime(e.target.value)} />
              </div>
              <div className="form-group">
                <label>End Time</label>
                <input type="time" required value={endTime} onChange={e => setEndTime(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn" style={{ flex: 1 }}>{editingSlotId ? 'Update Slot' : 'Add Slot'}</button>
                {editingSlotId && (
                  <button type="button" className="btn btn-secondary" onClick={cancelEdit} style={{ flex: 1 }}>Cancel</button>
                )}
              </div>
            </form>
          </div>
          <div className="glass-card" style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <h3>Upcoming Slots (30 Days)</h3>
            <table style={{ fontSize: '14px' }}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {slots.map(s => (
                  <tr key={s.id}>
                    <td>{s.slotDate}</td>
                    <td>{s.startTime} - {s.endTime}</td>
                    <td>{s.isBooked ? 'Booked' : 'Available'}</td>
                    <td>
                      {!s.isBooked && (
                        <>
                          <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px', marginRight: '6px' }} onClick={() => editSlot(s)}>Edit</button>
                          <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px', color: '#ef4444', borderColor: '#ef4444' }} onClick={() => deleteSlot(s.id)}>Delete</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'prescription' && (
        <div className="glass-card">
          <h3>Write Prescription for Appointment #{selectedApptId}</h3>
          <form onSubmit={submitPrescription}>
            <div className="form-group">
              <label>Doctor Notes</label>
              <input type="text" value={notes} onChange={e => setNotes(e.target.value)} required />
            </div>
            
            <h4>Medicines</h4>
            {prescriptions.map((p, index) => (
              <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                <select style={{ flex: 1, padding: '8px', borderRadius: '4px' }} required value={p.medicineId} onChange={e => {
                  const newP = [...prescriptions]; newP[index].medicineId = e.target.value; setPrescriptions(newP);
                }}>
                  <option value="">Select Medicine</option>
                  {medicines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <input type="text" placeholder="Dosage (e.g. 1-0-1)" style={{ flex: 1, margin: 0 }} required value={p.dosage} onChange={e => {
                  const newP = [...prescriptions]; newP[index].dosage = e.target.value; setPrescriptions(newP);
                }} />
                <input type="number" placeholder="Days" style={{ width: '80px', margin: 0 }} required value={p.durationDays} onChange={e => {
                  const newP = [...prescriptions]; newP[index].durationDays = e.target.value; setPrescriptions(newP);
                }} min="1" />
              </div>
            ))}
            <button type="button" onClick={() => setPrescriptions([...prescriptions, { medicineId: '', dosage: '', durationDays: 1 }])} style={{ background: 'none', border: '1px solid var(--primary)', color: 'var(--primary)', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', marginBottom: '20px' }}>
              + Add Another Medicine
            </button>
            <br />
            <button type="submit" className="btn">Save Prescription</button>
            <button type="button" className="btn btn-secondary" style={{ marginLeft: '10px' }} onClick={() => setView('appointments')}>Cancel</button>
          </form>
        </div>
      )}

      {view === 'myPrescriptions' && (
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0 }}>Your Prescriptions</h3>
            <span style={{ fontSize: '13px', opacity: 0.6 }}>{myPrescriptions.length} issued</span>
          </div>
          {myPrescriptions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', opacity: 0.6 }}>
              <div style={{ fontSize: '40px' }}>💊</div>
              <p>No prescriptions issued yet.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '14px' }}>
              {myPrescriptions.map(p => (
                <div key={p.id} style={{
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  position: 'relative',
                  overflow: 'hidden',
                }}>
                  {/* Patient name badge — top right */}
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    background: 'linear-gradient(135deg, #0d9488, #0f766e)',
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: 700,
                    padding: '5px 14px 5px 18px',
                    borderBottomLeftRadius: '12px',
                    letterSpacing: '0.02em',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}>
                    <span>👤</span>
                    {p.patientName || `Patient #${p.patientId}`}
                  </div>

                  {/* Top row: Prescription ID + date */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingRight: '160px' }}>
                    <strong>Prescription #{p.id}</strong>
                    <span style={{ opacity: 0.55, fontSize: '13px' }}>(Appt #{p.appointmentId})</span>
                    <span style={{ fontSize: '12px', opacity: 0.6, marginLeft: 'auto' }}>
                      {p.createdAt ? new Date(p.createdAt).toLocaleString() : ''}
                    </span>
                  </div>

                  {/* Notes */}
                  <div style={{ marginTop: '10px' }}>
                    <span style={{ opacity: 0.7 }}>Notes:</span> {p.notes}
                  </div>

                  {/* Medicines table */}
                  <div style={{ marginTop: '12px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>Medicines</div>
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

      {view === 'tests' && (
        <div className="glass-card">
          <h3>Tests</h3>
          {tests.length === 0 ? <p>No tests recorded.</p> : (
            <table>
              <thead>
                <tr>
                  <th>Appt</th>
                  <th>Patient</th>
                  <th>Status</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {tests.map(t => (
                  <tr key={t.id}>
                    <td>#{t.appointmentId}</td>
                    <td>{t.patientName || t.patientId}</td>
                    <td>{t.status}</td>
                    <td>{t.notes || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {view === 'followups' && (
        <div className="glass-card">
          <h3>Follow-ups</h3>
          {followups.length === 0 ? <p>No follow-ups scheduled.</p> : (
            <table>
              <thead>
                <tr>
                  <th>Due Date</th>
                  <th>Patient</th>
                  <th>Appt</th>
                  <th>Days After</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {followups.map(f => (
                  <tr key={f.id}>
                    <td>{f.dueDate}</td>
                    <td>{f.patientName || f.patientId}</td>
                    <td>#{f.appointmentId}</td>
                    <td>{f.daysAfter}</td>
                    <td>{f.status}</td>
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
