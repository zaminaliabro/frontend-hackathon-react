import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import ReceptionistDashboard from './pages/ReceptionistDashboard';
import Patients from './pages/Patients';
import PatientDetail from './pages/PatientDetail';
import Appointments from './pages/Appointments';
import Prescriptions from './pages/Prescriptions';
import Analytics from './pages/Analytics';
import './App.css';

const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
};

const RoleRedirect = () => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" />;
  
  switch (user.role) {
    case 'admin':
      return <Navigate to="/admin/dashboard" />;
    case 'doctor':
      return <Navigate to="/doctor/dashboard" />;
    case 'receptionist':
      return <Navigate to="/receptionist/dashboard" />;
    default:
      return <Navigate to="/login" />;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<RoleRedirect />} />
            
            <Route
              path="/admin/dashboard"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/patients"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <Patients />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <Analytics />
                </PrivateRoute>
              }
            />
            
            <Route
              path="/doctor/dashboard"
              element={
                <PrivateRoute allowedRoles={['doctor']}>
                  <DoctorDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/doctor/patients"
              element={
                <PrivateRoute allowedRoles={['doctor']}>
                  <Patients />
                </PrivateRoute>
              }
            />
            <Route
              path="/doctor/appointments"
              element={
                <PrivateRoute allowedRoles={['doctor']}>
                  <Appointments />
                </PrivateRoute>
              }
            />
            <Route
              path="/doctor/prescriptions"
              element={
                <PrivateRoute allowedRoles={['doctor']}>
                  <Prescriptions />
                </PrivateRoute>
              }
            />
            <Route
              path="/doctor/patient/:id"
              element={
                <PrivateRoute allowedRoles={['doctor']}>
                  <PatientDetail />
                </PrivateRoute>
              }
            />
            
            <Route
              path="/receptionist/dashboard"
              element={
                <PrivateRoute allowedRoles={['receptionist']}>
                  <ReceptionistDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/receptionist/patients"
              element={
                <PrivateRoute allowedRoles={['receptionist']}>
                  <Patients />
                </PrivateRoute>
              }
            />
            <Route
              path="/receptionist/appointments"
              element={
                <PrivateRoute allowedRoles={['receptionist']}>
                  <Appointments />
                </PrivateRoute>
              }
            />
          </Routes>
          <ToastContainer position="top-right" autoClose={3000} />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
