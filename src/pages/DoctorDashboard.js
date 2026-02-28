import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { Link } from 'react-router-dom';

const DoctorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, appointmentsRes] = await Promise.all([
        axios.get('/analytics/doctor'),
        axios.get('/appointments')
      ]);
      setStats(statsRes.data);
      setUpcomingAppointments(appointmentsRes.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching data:', error);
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
          <h1>Doctor Dashboard</h1>
          <p>Welcome back, Dr. {stats?.upcomingAppointments?.[0]?.doctorId?.name || 'Doctor'}</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Today's Appointments</h3>
            <div className="stat-value">{stats?.dailyAppointments || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Monthly Appointments</h3>
            <div className="stat-value">{stats?.monthlyAppointments || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Prescriptions This Month</h3>
            <div className="stat-value">{stats?.prescriptionCount || 0}</div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Upcoming Appointments</h2>
            <Link to="/doctor/appointments" className="btn btn-secondary">
              View All
            </Link>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {upcomingAppointments.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center' }}>
                      No upcoming appointments
                    </td>
                  </tr>
                ) : (
                  upcomingAppointments.map((apt) => (
                    <tr key={apt._id}>
                      <td>{apt.patientId?.name}</td>
                      <td>{new Date(apt.date).toLocaleDateString()}</td>
                      <td>{apt.time}</td>
                      <td>
                        <span className={`badge badge-${apt.status}`}>
                          {apt.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
