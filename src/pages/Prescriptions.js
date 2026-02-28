import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Sidebar from '../components/Sidebar';

const Prescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    appointmentId: '',
    medicines: [{ name: '', dosage: '', frequency: '', duration: '' }],
    instructions: '',
    notes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prescriptionsRes, patientsRes, appointmentsRes] = await Promise.all([
        axios.get('/prescriptions'),
        axios.get('/patients'),
        axios.get('/appointments')
      ]);
      setPrescriptions(prescriptionsRes.data);
      setPatients(patientsRes.data);
      setAppointments(appointmentsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('medicine-')) {
      const parts = name.split('-');
      const index = parts[1];
      const field = parts[2];
      const newMedicines = [...formData.medicines];
      newMedicines[index][field] = value;
      setFormData({ ...formData, medicines: newMedicines });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const addMedicine = () => {
    setFormData({
      ...formData,
      medicines: [...formData.medicines, { name: '', dosage: '', frequency: '', duration: '' }]
    });
  };

  const removeMedicine = (index) => {
    const newMedicines = formData.medicines.filter((_, i) => i !== index);
    setFormData({ ...formData, medicines: newMedicines });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/prescriptions', formData);
      toast.success('Prescription created successfully');
      setShowModal(false);
      setFormData({
        patientId: '',
        appointmentId: '',
        medicines: [{ name: '', dosage: '', frequency: '', duration: '' }],
        instructions: '',
        notes: ''
      });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error creating prescription');
    }
  };

  const handleDownloadPDF = async (prescriptionId) => {
    try {
      const response = await axios.get(`/prescriptions/${prescriptionId}/pdf`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `prescription-${prescriptionId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Prescription downloaded');
    } catch (error) {
      toast.error('Error downloading prescription');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <Sidebar />
      <div className="main-content">
        <div className="page-header">
          <h1>Prescriptions</h1>
          <p>Manage patient prescriptions</p>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>All Prescriptions</h2>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              + Create Prescription
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Date</th>
                  <th>Medicines</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center' }}>
                      No prescriptions found
                    </td>
                  </tr>
                ) : (
                  prescriptions.map((pres) => (
                    <tr key={pres._id}>
                      <td>{pres.patientId?.name}</td>
                      <td>{new Date(pres.createdAt).toLocaleDateString()}</td>
                      <td>{pres.medicines.length} medicine(s)</td>
                      <td>
                        <button
                          className="btn btn-primary"
                          style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                          onClick={() => handleDownloadPDF(pres._id)}
                        >
                          Download PDF
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
              <div className="modal-header">
                <h2>Create Prescription</h2>
                <button className="close-btn" onClick={() => setShowModal(false)}>
                  ×
                </button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Patient *</label>
                  <select
                    name="patientId"
                    value={formData.patientId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Patient</option>
                    {patients.map((patient) => (
                      <option key={patient._id} value={patient._id}>
                        {patient.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Appointment (Optional)</label>
                  <select
                    name="appointmentId"
                    value={formData.appointmentId}
                    onChange={handleChange}
                  >
                    <option value="">None</option>
                    {appointments
                      .filter(apt => apt.patientId?._id === formData.patientId)
                      .map((apt) => (
                        <option key={apt._id} value={apt._id}>
                          {new Date(apt.date).toLocaleDateString()} - {apt.time}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Medicines *</label>
                  {formData.medicines.map((medicine, index) => (
                    <div key={index} style={{ marginBottom: '1rem', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <strong>Medicine {index + 1}</strong>
                        {formData.medicines.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-danger"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                            onClick={() => removeMedicine(index)}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <input
                          type="text"
                          placeholder="Medicine Name *"
                          name={`medicine-${index}-name`}
                          value={medicine.name}
                          onChange={handleChange}
                          required
                        />
                        <input
                          type="text"
                          placeholder="Dosage *"
                          name={`medicine-${index}-dosage`}
                          value={medicine.dosage}
                          onChange={handleChange}
                          required
                        />
                        <input
                          type="text"
                          placeholder="Frequency * (e.g., 2 times daily)"
                          name={`medicine-${index}-frequency`}
                          value={medicine.frequency}
                          onChange={handleChange}
                          required
                        />
                        <input
                          type="text"
                          placeholder="Duration * (e.g., 7 days)"
                          name={`medicine-${index}-duration`}
                          value={medicine.duration}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={addMedicine}
                  >
                    + Add Medicine
                  </button>
                </div>

                <div className="form-group">
                  <label>Instructions</label>
                  <textarea
                    name="instructions"
                    value={formData.instructions}
                    onChange={handleChange}
                    rows="3"
                  />
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows="3"
                  />
                </div>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Create Prescription
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Prescriptions;
