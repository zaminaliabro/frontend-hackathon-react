import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const isActive = (path) => location.pathname === path;

  const adminNav = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/admin/patients', label: 'Patients', icon: '👥' },
    { path: '/admin/analytics', label: 'Analytics', icon: '📈' },
  ];

  const doctorNav = [
    { path: '/doctor/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/doctor/patients', label: 'Patients', icon: '👥' },
    { path: '/doctor/appointments', label: 'Appointments', icon: '📅' },
    { path: '/doctor/prescriptions', label: 'Prescriptions', icon: '💊' },
  ];

  const receptionistNav = [
    { path: '/receptionist/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/receptionist/patients', label: 'Patients', icon: '👥' },
    { path: '/receptionist/appointments', label: 'Appointments', icon: '📅' },
  ];

  let navItems = [];
  if (user?.role === 'admin') navItems = adminNav;
  else if (user?.role === 'doctor') navItems = doctorNav;
  else if (user?.role === 'receptionist') navItems = receptionistNav;

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Zamin Healthcare</h2>
        <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>{user?.name}</p>
        <span className={`badge badge-${user?.subscriptionPlan || 'free'}`}>
          {user?.subscriptionPlan?.toUpperCase() || 'FREE'}
        </span>
      </div>
      
      <nav>
        <ul className="sidebar-nav">
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={isActive(item.path) ? 'active' : ''}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
