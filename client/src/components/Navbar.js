import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const patientLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { to: '/doctors', label: 'Find Doctors', icon: 'search' },
    { to: '/appointments', label: 'Appointments', icon: 'calendar' },
  ];
  const doctorLinks = [
    { to: '/doctor', label: 'Dashboard', icon: 'dashboard' },
  ];
  const adminLinks = [
    { to: '/admin', label: 'Dashboard', icon: 'dashboard' },
    { to: '/admin/doctors', label: 'Doctors', icon: 'doctor' },
    { to: '/admin/appointments', label: 'Appointments', icon: 'calendar' },
    { to: '/admin/patients', label: 'Patients', icon: 'users' },
  ];
  const links = user?.role === 'admin' ? adminLinks : user?.role === 'doctor' ? doctorLinks : patientLinks;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon"><Icon name="heart" size={19} /></span>
          <span className="brand-text">MediBook</span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className={`nav-link ${location.pathname === l.to ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}>
              <Icon name={l.icon} size={17} /> {l.label}
            </Link>
          ))}
        </div>

        <div className="navbar-right">
          <div className="user-info">
            <div className="user-avatar">{user?.name?.charAt(0)}</div>
            <div className="user-meta">
              <span className="user-name">{user?.name}</span>
              <span className={`user-role ${user?.role}`}>{user?.role}</span>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
        </div>

        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
          <Icon name={menuOpen ? 'x' : 'menu'} size={22} />
        </button>
      </div>
    </nav>
  );
}
