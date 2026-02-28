import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

const PatientDetail = () => {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiFormData, setAiFormData] = useState({
    symptoms: '',
    age: '',
    gender: '',
    history: ''
  });
  const [aiResult, setAiResult] = useState(null);
  const { user } = useAuth();

  const fetchData = useCallback(async () => {
    try {
      const [patientRes, historyRes] = await Promise.all([
        axios.get(`/patients/${id}`),
        axios.get(`/analytics/patient/${id}/history`)
      ]);
      setPatient(patientRes.data);
      setHistory(historyRes.data);
    } catch (error) {
      toast.error('Error fetching patient data');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAISubmit = async (e) => {
    e.preventDefault();
    if (user?.subscriptionPlan !== 'pro') {
      toast.error('AI features require Pro subscription');
      return;
    }

    try {
      const response = await axios.post('/ai/symptom-checker', {
        patientId: id,
        ...aiFormData,
        age: aiFormData.age || patient.age,
        gender: aiFormData.gender || patient.gender
      });
      setAiResult(response.data);
      toast.success('AI analysis completed');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error analyzing symptoms');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!patient) return <div>Patient not found</div>;

  return (
    <div>
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <h1>Patient Profile: {patient.name}</h1>
          <p>Complete medical history and timeline</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Age</h3>
            <div className="stat-value">{patient.age}</div>
          </div>
          <div className="stat-card">
            <h3>Gender</h3>
            <div className="stat-value">{patient.gender}</div>
          </div>
          <div className="stat-card">
            <h3>Contact</h3>
            <div className="stat-value" style={{ fontSize: '1rem' }}>{patient.contact}</div>
          </div>
        </div>

        {user?.role === 'doctor' && user?.subscriptionPlan === 'pro' && (
          <div className="card">
            <div className="card-header">
              <h2>AI Symptom Checker</h2>
              <button className="btn btn-primary" onClick={() => setShowAIModal(true)}>
                Analyze Symptoms
              </button>
            </div>
          </div>
        )}

        <div className="card">
          <div className="card-header">
            <h2>Medical History Timeline</h2>
          </div>
          <div style={{ padding: '1rem' }}>
            {history.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#64748b' }}>No medical history available</p>
            ) : (
              <div style={{ position: 'relative', paddingLeft: '2rem' }}>
                {history.map((item, index) => (
                  <div key={index} style={{ marginBottom: '2rem', position: 'relative' }}>
                    <div style={{
                      position: 'absolute',
                      left: '-2rem',
                      top: '0.5rem',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      backgroundColor: item.type === 'appointment' ? '#0ea5e9' : 
                                     item.type === 'prescription' ? '#10b981' : '#f59e0b',
                      border: '2px solid white',
                      boxShadow: '0 0 0 2px #e2e8f0'
                    }} />
                    <div style={{
                      padding: '1rem',
                      background: 'white',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      marginLeft: '1rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <strong style={{ textTransform: 'capitalize' }}>{item.type}</strong>
                        <span style={{ color: '#64748b', fontSize: '0.875rem' }}>
                          {new Date(item.date).toLocaleString()}
                        </span>
                      </div>
                      {item.type === 'appointment' && (
                        <div>
                          <p>Status: <span className={`badge badge-${item.data.status}`}>{item.data.status}</span></p>
                          <p>Doctor: {item.data.doctorId?.name}</p>
                          {item.data.notes && <p>Notes: {item.data.notes}</p>}
                        </div>
                      )}
                      {item.type === 'prescription' && (
                        <div>
                          <p>Doctor: {item.data.doctorId?.name}</p>
                          <p>Medicines: {item.data.medicines.length}</p>
                          {item.data.instructions && <p>Instructions: {item.data.instructions}</p>}
                        </div>
                      )}
                      {item.type === 'diagnosis' && (
                        <div>
                          <p>Doctor: {item.data.doctorId?.name}</p>
                          <p>Symptoms: {item.data.symptoms}</p>
                          {item.data.aiResponse && (
                            <div style={{ marginTop: '0.5rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '4px' }}>
                              <p><strong>Risk Level:</strong> <span className={`badge badge-${item.data.riskLevel}`}>{item.data.riskLevel}</span></p>
                              {item.data.aiResponse.possibleConditions && (
                                <p><strong>Possible Conditions:</strong> {item.data.aiResponse.possibleConditions.join(', ')}</p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {showAIModal && (
          <div className="modal-overlay" onClick={() => setShowAIModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>AI Symptom Checker</h2>
                <button className="close-btn" onClick={() => setShowAIModal(false)}>
                  ×
                </button>
              </div>
              <form onSubmit={handleAISubmit}>
                <div className="form-group">
                  <label>Symptoms *</label>
                  <textarea
                    name="symptoms"
                    value={aiFormData.symptoms}
                    onChange={(e) => setAiFormData({ ...aiFormData, symptoms: e.target.value })}
                    rows="4"
                    required
                    placeholder="Describe patient symptoms..."
                  />
                </div>
                <div className="form-group">
                  <label>Medical History</label>
                  <textarea
                    name="history"
                    value={aiFormData.history}
                    onChange={(e) => setAiFormData({ ...aiFormData, history: e.target.value })}
                    rows="3"
                    placeholder="Previous medical history..."
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  Analyze
                </button>
              </form>
              {aiResult && (
                <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <h3>AI Analysis Results</h3>
                  <p><strong>Risk Level:</strong> <span className={`badge badge-${aiResult.aiResponse.riskLevel}`}>{aiResult.aiResponse.riskLevel}</span></p>
                  <p><strong>Possible Conditions:</strong> {aiResult.aiResponse.possibleConditions?.join(', ')}</p>
                  <p><strong>Suggested Tests:</strong> {aiResult.aiResponse.suggestedTests?.join(', ')}</p>
                  <p><strong>Explanation:</strong> {aiResult.aiResponse.explanation}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDetail;
