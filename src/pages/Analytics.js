import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Sidebar from '../components/Sidebar';

const Analytics = () => {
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

  const chartData = [
    { name: 'Total Patients', value: stats?.totalPatients || 0 },
    { name: 'Total Doctors', value: stats?.totalDoctors || 0 },
    { name: 'Total Appointments', value: stats?.totalAppointments || 0 },
    { name: 'Monthly Appointments', value: stats?.monthlyAppointments || 0 },
  ];

  return (
    <div>
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <h1>Analytics Dashboard</h1>
          <p>Comprehensive system analytics</p>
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
            <h2>System Overview</h2>
          </div>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#0ea5e9" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
