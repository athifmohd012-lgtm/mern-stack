import React, { useEffect, useState, useCallback } from 'react';
import API from '../utils/api';
import './Dashboard.css';

export default function ManagePatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ total: 0 });
  const [msg, setMsg] = useState('');

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 20 });
      if (search) params.set('search', search);
      const { data } = await API.get(`/users?${params}`);
      setPatients(data.users);
      setPagination({ total: data.total });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this patient? This will NOT delete their appointments.')) return;
    try { await API.delete(`/users/${id}`); setMsg('Patient deleted.'); fetchPatients(); }
    catch (err) { setMsg('Failed to delete'); }
  };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1>Manage Patients</h1>
        <p>{pagination.total} registered patients</p>
      </div>

      {msg && <div className="alert alert-info">{msg} <button style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setMsg('')}>✕</button></div>}

      <div style={{ marginBottom: 20 }}>
        <input className="form-control" style={{ maxWidth: 320 }} placeholder="Search by name or email…"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card">
        {loading ? (
          <div style={{ padding: 60, textAlign: 'center' }}><div className="pulse-loader" style={{ margin: '0 auto' }}></div></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>No patients found</td></tr>
                ) : patients.map(p => (
                  <tr key={p._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--teal-pale)', color: 'var(--teal-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 }}>
                          {p.name?.charAt(0)}
                        </div>
                        <span style={{ fontWeight: 500 }}>{p.name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--muted)' }}>{p.email}</td>
                    <td>{p.phone || '—'}</td>
                    <td style={{ color: 'var(--muted)', fontSize: 13 }}>{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
