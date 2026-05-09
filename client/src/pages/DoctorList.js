import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import Icon from '../components/Icon';
import './Dashboard.css';

const getToday = () => {
  const date = new Date();
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return offsetDate.toISOString().split('T')[0];
};

export default function DoctorList() {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', specialization: '', date: '' });
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchDoctors = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 9 });
      if (filters.search) params.set('search', filters.search);
      if (filters.specialization) params.set('specialization', filters.specialization);
      if (filters.date) params.set('date', filters.date);
      const { data } = await API.get(`/doctors?${params}`);
      setDoctors(data.doctors);
      setPagination({ page: data.page, pages: data.pages, total: data.total });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchDoctors(1); }, [fetchDoctors]);

  useEffect(() => {
    API.get('/doctors/specializations').then(r => setSpecializations(r.data)).catch(console.error);
  }, []);

  const today = getToday();

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1>Find a Doctor</h1>
        <p>Browse specialists and book an appointment.</p>
      </div>

      <div className="filters-bar">
        <div className="form-group" style={{ flex: 2 }}>
          <label>Search</label>
          <input className="form-control" placeholder="Search by name or specialization..."
            value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Specialization</label>
          <select className="form-control" value={filters.specialization}
            onChange={e => setFilters({ ...filters, specialization: e.target.value })}>
            <option value="">All</option>
            {specializations.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Available Date</label>
          <input className="form-control" type="date" min={today}
            value={filters.date} onChange={e => setFilters({ ...filters, date: e.target.value })} />
        </div>
        <button className="btn btn-secondary" onClick={() => setFilters({ search: '', specialization: '', date: '' })}>
          Clear
        </button>
      </div>

      <div style={{ marginBottom: 12, color: 'var(--muted)', fontSize: 14 }}>
        {!loading && <span>{pagination.total} doctor{pagination.total !== 1 ? 's' : ''} found</span>}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div className="pulse-loader"></div>
        </div>
      ) : doctors.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Icon name="doctor" size={30} /></div>
          <h3>No doctors found</h3>
          <p>Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="doctor-grid">
          {doctors.map(doc => {
            const freeSlots = (doc.availableSlots || []).filter(s => !s.isBooked && s.date >= today);
            return (
              <div key={doc._id} className="doctor-card">
                <div className="doc-header">
                  <div className="doc-avatar">{doc.name.charAt(0)}</div>
                  <div>
                    <div className="doc-name">Dr. {doc.name}</div>
                    <div className="doc-spec">{doc.specialization}</div>
                  </div>
                </div>
                <div className="doc-meta">
                  <div className="doc-meta-item">Rating {doc.rating}</div>
                  <div className="doc-meta-item">{doc.experience}y exp</div>
                  <div className="doc-meta-item">Rs. {doc.consultationFee}</div>
                </div>
                {doc.bio && <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12, lineHeight: 1.5 }}>{doc.bio.substring(0, 90)}{doc.bio.length > 90 ? '...' : ''}</p>}
                <div className="doc-slots">
                  <div className="doc-slots-label">
                    {freeSlots.length > 0 ? `${freeSlots.length} slot${freeSlots.length !== 1 ? 's' : ''} available` : 'No available slots'}
                  </div>
                  <div className="slot-pills">
                    {freeSlots.slice(0, 3).map(s => (
                      <span key={s._id} className="slot-pill">{s.date} {s.time}</span>
                    ))}
                    {freeSlots.length > 3 && <span className="slot-pill">+{freeSlots.length - 3} more</span>}
                  </div>
                </div>
                <Link to={`/book/${doc._id}`} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  Book Appointment
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="pagination">
          <button className="page-btn" disabled={pagination.page === 1} onClick={() => fetchDoctors(pagination.page - 1)}>Prev</button>
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
            <button key={p} className={`page-btn ${p === pagination.page ? 'active' : ''}`} onClick={() => fetchDoctors(p)}>{p}</button>
          ))}
          <button className="page-btn" disabled={pagination.page === pagination.pages} onClick={() => fetchDoctors(pagination.page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
