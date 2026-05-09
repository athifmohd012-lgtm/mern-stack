import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import Icon from '../components/Icon';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/appointments/my?type=upcoming').then(r => setAppointments(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const quickActions = [
    { icon: 'search', label: 'Browse Doctors', to: '/doctors', sub: 'Find by specialization' },
    { icon: 'clipboard', label: 'My Appointments', to: '/appointments', sub: 'View history' },
    { icon: 'calendar', label: 'Book Now', to: '/doctors', sub: 'Schedule a visit' },
  ];

  return (
    <div className="page-wrap">
      <div className="dash-welcome">
        <div>
          <h1>Good morning, {user?.name?.split(' ')[0]}</h1>
          <p className="dash-date">{today}</p>
        </div>
        <Link to="/doctors" className="btn btn-primary btn-lg">
          Book Appointment
        </Link>
      </div>

      <div className="grid-3" style={{ marginBottom: 32 }}>
        <div className="stat-card card">
          <div className="stat-icon" style={{ background: '#e8f2ff', color: '#0057c2' }}><Icon name="calendar" size={22} /></div>
          <div className="stat-value">{appointments.length}</div>
          <div className="stat-label">Upcoming Appointments</div>
        </div>
        <div className="stat-card card" style={{ cursor: 'pointer' }} onClick={() => window.location.href = '/doctors'}>
          <div className="stat-icon" style={{ background: '#ecfdf5', color: '#047857' }}><Icon name="doctor" size={22} /></div>
          <div className="stat-value">50+</div>
          <div className="stat-label">Available Doctors</div>
        </div>
        <div className="stat-card card">
          <div className="stat-icon" style={{ background: '#fff7ed', color: '#c2410c' }}><Icon name="star" size={22} /></div>
          <div className="stat-value">4.8</div>
          <div className="stat-label">Average Doctor Rating</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header" style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Upcoming Appointments</h3>
          <Link to="/appointments" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}><div className="pulse-loader" style={{ margin: '0 auto' }}></div></div>
        ) : appointments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Icon name="calendar" size={30} /></div>
            <h3>No upcoming appointments</h3>
            <p>Book your first appointment with a specialist</p>
            <Link to="/doctors" className="btn btn-primary" style={{ marginTop: 16 }}>Find Doctors</Link>
          </div>
        ) : (
          <div className="appt-list">
            {appointments.slice(0, 5).map(a => (
              <div key={a._id} className="appt-item">
                <div className="appt-avatar">{a.doctorId?.name?.charAt(0)}</div>
                <div className="appt-info">
                  <div className="appt-doctor">{a.doctorId?.name}</div>
                  <div className="appt-spec">{a.doctorId?.specialization}</div>
                </div>
                <div className="appt-time">
                  <div className="appt-date">{new Date(a.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', timeZone: 'UTC' })}</div>
                  <div className="appt-slot">{a.time}</div>
                </div>
                <span className={`badge badge-${a.status}`}>{a.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="quick-links" style={{ marginTop: 24 }}>
        <h3 style={{ marginBottom: 16 }}>Quick Actions</h3>
        <div className="grid-3">
          {quickActions.map(q => (
            <Link key={q.to + q.label} to={q.to} className="quick-card card">
              <div className="quick-icon"><Icon name={q.icon} size={24} /></div>
              <div>
                <div className="quick-label">{q.label}</div>
                <div className="quick-sub">{q.sub}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
