import React, { useEffect, useState, useCallback } from 'react';
import API from '../utils/api';
import Icon from '../components/Icon';
import './Dashboard.css';

const EMPTY_DOCTOR = {
  name: '',
  specialization: '',
  email: '',
  password: '',
  phone: '',
  experience: '',
  bio: '',
  consultationFee: 500,
  rating: 4.5,
  isActive: true
};

export default function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_DOCTOR);
  const [editId, setEditId] = useState(null);
  const [slotDoctor, setSlotDoctor] = useState(null);
  const [slots, setSlots] = useState([{ date: '', time: '' }]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 1, total: 0 });

  const fetchDoctors = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: p, limit: 8, isActive: 'all' });
      if (search) params.set('search', search);
      const { data } = await API.get(`/doctors?${params}`);
      setDoctors(data.doctors);
      setPagination({ pages: data.pages, total: data.total });
      setPage(p);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not load doctors');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { fetchDoctors(1); }, [fetchDoctors]);

  const openAdd = () => { setForm(EMPTY_DOCTOR); setEditId(null); setMsg(''); setModal('add'); };
  const openEdit = (doc) => { setForm({ ...doc, password: '' }); setEditId(doc._id); setMsg(''); setModal('edit'); };
  const openSlots = (doc) => { setSlotDoctor(doc); setSlots([{ date: '', time: '' }]); setMsg(''); setModal('slots'); };

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      const payload = { ...form };
      if (editId && !payload.password) delete payload.password;
      if (!editId && (!payload.password || payload.password.length < 6)) {
        setMsg('Doctor password must be at least 6 characters');
        return;
      }

      if (editId) {
        await API.put(`/doctors/${editId}`, payload);
        setMsg('Doctor updated.');
      } else {
        await API.post('/doctors', payload);
        setMsg('Doctor added. They can now log in with this email and password.');
      }
      setModal(null);
      fetchDoctors(page);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error saving doctor');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this doctor and their login account?')) return;
    try {
      await API.delete(`/doctors/${id}`);
      setMsg('Doctor deleted.');
      fetchDoctors(page);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleDeleteSlot = async (doctorId, slotId) => {
    try {
      const { data } = await API.delete(`/doctors/${doctorId}/slots/${slotId}`);
      setSlotDoctor(data);
      setDoctors(prev => prev.map(d => d._id === doctorId ? data : d));
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to delete slot');
    }
  };

  const handleAddSlots = async () => {
    const valid = slots.filter(s => s.date && s.time);
    if (!valid.length) { setMsg('Add at least one slot with date and time'); return; }
    setSaving(true);
    setMsg('');
    try {
      const { data } = await API.post(`/doctors/${slotDoctor._id}/slots`, { slots: valid });
      setSlotDoctor(data);
      setSlots([{ date: '', time: '' }]);
      setMsg(`${valid.length} slot(s) saved.`);
      fetchDoctors(page);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error adding slots');
    } finally {
      setSaving(false);
    }
  };

  const TIME_OPTIONS = ['08:00','08:30','09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30','18:00'];

  return (
    <div className="page-wrap">
      <div className="dash-welcome">
        <div>
          <h1>Manage Doctors</h1>
          <p style={{ color: 'var(--muted)', marginTop: 4 }}>{pagination.total} doctors total</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>Add Doctor</button>
      </div>

      {msg && <div className="alert alert-info">{msg} <button style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setMsg('')}>x</button></div>}

      <div style={{ marginBottom: 20 }}>
        <input className="form-control" style={{ maxWidth: 320 }} placeholder="Search doctors..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}><div className="pulse-loader" style={{ margin: '0 auto' }}></div></div>
      ) : doctors.length === 0 ? (
        <div className="empty-state card" style={{ padding: 60 }}>
          <div className="empty-icon"><Icon name="doctor" size={30} /></div>
          <h3>No doctors yet</h3>
          <p>Add your first doctor to get started</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={openAdd}>Add Doctor</button>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Experience</th>
                  <th>Fee</th>
                  <th>Free Slots</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map(doc => {
                  const freeSlots = doc.availableSlots?.filter(s => !s.isBooked).length || 0;
                  return (
                    <tr key={doc._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="doc-avatar" style={{ width: 36, height: 36, fontSize: 14 }}>{doc.name.charAt(0)}</div>
                          <div><div style={{ fontWeight: 600 }}>Dr. {doc.name}</div><div style={{ fontSize: 12, color: 'var(--muted)' }}>{doc.email}</div></div>
                        </div>
                      </td>
                      <td>{doc.specialization}</td>
                      <td>{doc.experience}y</td>
                      <td>Rs. {doc.consultationFee}</td>
                      <td>
                        <span style={{ color: freeSlots > 0 ? 'var(--blue)' : 'var(--red)', fontWeight: 500 }}>{freeSlots}</span>
                        <button className="btn btn-secondary btn-sm" style={{ marginLeft: 8 }} onClick={() => openSlots(doc)}>Manage</button>
                      </td>
                      <td><span className={`badge ${doc.isActive ? 'badge-booked' : 'badge-cancelled'}`}>{doc.isActive ? 'Active' : 'Inactive'}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(doc)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(doc._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="pagination">
          <button className="page-btn" disabled={page === 1} onClick={() => fetchDoctors(page - 1)}>Prev</button>
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
            <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => fetchDoctors(p)}>{p}</button>
          ))}
          <button className="page-btn" disabled={page === pagination.pages} onClick={() => fetchDoctors(page + 1)}>Next</button>
        </div>
      )}

      {(modal === 'add' || modal === 'edit') && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <h2>{modal === 'add' ? 'Add Doctor' : 'Edit Doctor'}</h2>
              <button className="modal-close" onClick={() => setModal(null)}>x</button>
            </div>
            <div className="modal-body">
              {msg && <div className="alert alert-error">{msg}</div>}
              <div className="grid-2">
                <div className="form-group"><label>Full Name *</label><input className="form-control" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                <div className="form-group"><label>Specialization *</label><input className="form-control" placeholder="e.g. Cardiology" value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} /></div>
                <div className="form-group"><label>Email *</label><input className="form-control" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                <div className="form-group"><label>{modal === 'add' ? 'Login Password *' : 'New Login Password'}</label><input className="form-control" type="password" placeholder={modal === 'add' ? 'Minimum 6 characters' : 'Leave blank to keep current password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></div>
                <div className="form-group"><label>Phone</label><input className="form-control" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
                <div className="form-group"><label>Experience (years)</label><input className="form-control" type="number" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} /></div>
                <div className="form-group"><label>Consultation Fee (Rs.)</label><input className="form-control" type="number" value={form.consultationFee} onChange={e => setForm({ ...form, consultationFee: e.target.value })} /></div>
                <div className="form-group"><label>Rating (0-5)</label><input className="form-control" type="number" min={0} max={5} step={0.1} value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })} /></div>
                <div className="form-group"><label>Status</label>
                  <select className="form-control" value={String(form.isActive)} onChange={e => setForm({ ...form, isActive: e.target.value === 'true' })}>
                    <option value="true">Active</option><option value="false">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Bio</label><textarea className="form-control" rows={3} placeholder="Doctor's bio..." value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Doctor'}</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'slots' && slotDoctor && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal" style={{ maxWidth: 640 }}>
            <div className="modal-header">
              <h2>Slots - Dr. {slotDoctor.name}</h2>
              <button className="modal-close" onClick={() => setModal(null)}>x</button>
            </div>
            <div className="modal-body">
              {msg && <div className="alert alert-info">{msg}</div>}
              <h4 style={{ marginBottom: 12 }}>Add New Slots</h4>
              {slots.map((slot, i) => (
                <div key={i} className="grid-2" style={{ marginBottom: 8, alignItems: 'flex-end' }}>
                  <div className="form-group" style={{ margin: 0 }}><label>Date</label>
                    <input className="form-control" type="date" min={new Date().toISOString().split('T')[0]}
                      value={slot.date} onChange={e => { const s = [...slots]; s[i].date = e.target.value; setSlots(s); }} />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}><label>Time</label>
                    <select className="form-control" value={slot.time} onChange={e => { const s = [...slots]; s[i].time = e.target.value; setSlots(s); }}>
                      <option value="">Select time</option>
                      {TIME_OPTIONS.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => setSlots([...slots, { date: '', time: '' }])}>Add Row</button>
                <button className="btn btn-primary btn-sm" onClick={handleAddSlots} disabled={saving}>{saving ? 'Saving...' : 'Add Slots'}</button>
              </div>

              <h4 style={{ marginBottom: 12 }}>Existing Slots ({slotDoctor.availableSlots?.length || 0})</h4>
              {slotDoctor.availableSlots?.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: 14 }}>No slots added yet</p>
              ) : (
                <div style={{ maxHeight: 240, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 10 }}>
                  <table style={{ width: '100%' }}>
                    <thead><tr><th>Date</th><th>Time</th><th>Status</th><th></th></tr></thead>
                    <tbody>
                      {[...slotDoctor.availableSlots].sort((a,b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)).map(s => (
                        <tr key={s._id}>
                          <td>{s.date}</td>
                          <td>{s.time}</td>
                          <td><span className={`badge ${s.isBooked ? 'badge-cancelled' : 'badge-booked'}`}>{s.isBooked ? 'Booked' : 'Free'}</span></td>
                          <td><button className="btn btn-danger btn-sm" disabled={s.isBooked} onClick={() => handleDeleteSlot(slotDoctor._id, s._id)}>Remove</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
