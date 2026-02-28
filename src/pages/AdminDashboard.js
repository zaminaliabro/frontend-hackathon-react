import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/analytics/admin');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <h1>Admin Dashboard</h1>
          <p>Overview of your healthcare system</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Patients</h3>
            <div className="stat-value">{stats?.totalPatients || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Total Doctors</h3>
            <div className="stat-value">{stats?.totalDoctors || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Total Appointments</h3>
            <div className="stat-value">{stats?.totalAppointments || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Monthly Appointments</h3>
            <div className="stat-value">{stats?.monthlyAppointments || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Revenue (Simulated)</h3>
            <div className="stat-value">Rs. {stats?.revenue?.toLocaleString() || 0}</div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Quick Actions</h2>
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/admin/patients" className="btn btn-primary">
              Manage Patients
            </Link>
            <Link to="/admin/analytics" className="btn btn-primary">
              View Analytics
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
