import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import Icon from '../components/Icon';
import './Dashboard.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/appointments/stats'),
      API.get('/appointments?limit=5')
    ]).then(([s, a]) => {
      setStats(s.data);
      setRecentAppointments(a.data.appointments || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="pulse-loader"></div></div>;

  const statItems = [
    { label: 'Total Patients', value: stats?.totalPatients ?? '-', icon: 'users', color: '#e8f2ff', accent: '#0057c2' },
    { label: 'Total Doctors', value: stats?.totalDoctors ?? '-', icon: 'doctor', color: '#ecfdf5', accent: '#047857' },
    { label: 'Total Appointments', value: stats?.totalAppointments ?? '-', icon: 'clipboard', color: '#fff7ed', accent: '#c2410c' },
    { label: 'Active Bookings', value: stats?.activeBookings ?? '-', icon: 'calendar', color: '#eff6ff', accent: '#1d4ed8' },
    { label: 'Cancelled Today', value: stats?.cancelledToday ?? '-', icon: 'x', color: '#fef2f2', accent: '#b91c1c' },
  ];

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of the clinic's operations</p>
      </div>

      <div className="admin-stats">
        {statItems.map(s => (
          <div key={s.label} className="stat-card card">
            <div className="stat-icon" style={{ background: s.color, color: s.accent }}>
              <Icon name={s.icon} size={22} />
            </div>
            <div className="stat-value" style={{ color: s.accent }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <Link to="/admin/doctors" className="admin-quick-card card">
          <div className="aqc-icon" style={{ background: '#ecfdf5', color: '#047857' }}><Icon name="doctor" size={24} /></div>
          <div>
            <h3>Manage Doctors</h3>
            <p>Add, edit, or remove doctors and set their availability</p>
          </div>
          <span className="aqc-arrow">→</span>
        </Link>
        <Link to="/admin/appointments" className="admin-quick-card card">
          <div className="aqc-icon" style={{ background: '#e8f2ff', color: '#0057c2' }}><Icon name="calendar" size={24} /></div>
          <div>
            <h3>View Appointments</h3>
            <p>Monitor all bookings, cancel or complete them</p>
          </div>
          <span className="aqc-arrow">→</span>
        </Link>
      </div>

      <div className="card">
        <div className="card-header" style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Recent Appointments</h3>
          <Link to="/admin/appointments" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentAppointments.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--muted)' }}>No appointments yet</td></tr>
              ) : recentAppointments.map(a => (
                <tr key={a._id}>
                  <td><div style={{ fontWeight: 500 }}>{a.patientId?.name}</div><div style={{ fontSize: 12, color: 'var(--muted)' }}>{a.patientId?.email}</div></td>
                  <td><div style={{ fontWeight: 500 }}>Dr. {a.doctorId?.name}</div><div style={{ fontSize: 12, color: 'var(--muted)' }}>{a.doctorId?.specialization}</div></td>
                  <td>{a.date}</td>
                  <td>{a.time}</td>
                  <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
