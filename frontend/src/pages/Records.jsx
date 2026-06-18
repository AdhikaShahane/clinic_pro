import { useState, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineXMark, HiOutlineClipboardDocumentList } from 'react-icons/hi2';

const emptyForm = { patient_id: '', diagnosis: '', prescription: '', notes: '', vitals_bp: '', vitals_temp: '', vitals_pulse: '', vitals_weight: '' };

export default function Records() {
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const fetchRecords = () => {
    const params = selectedPatient ? `?patient_id=${selectedPatient}` : '';
    api.get(`/records${params}`).then(res => { setRecords(res.data); setLoading(false); });
  };

  useEffect(() => {
    api.get('/patients').then(res => setPatients(res.data));
  }, []);

  useEffect(() => { fetchRecords(); }, [selectedPatient]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/records', form);
      toast.success('Record created');
      setShowModal(false);
      setForm(emptyForm);
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    await api.delete(`/records/${id}`);
    toast.success('Record deleted');
    fetchRecords();
  };

  const getPatientName = (patientId) => {
    const p = patients.find(pt => pt.id === patientId);
    return p ? `${p.first_name} ${p.last_name}` : 'Unknown';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Medical Records</h1>
          <p className="text-gray-500 text-sm mt-1">Patient diagnosis & prescription history</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-700 text-white rounded-xl text-sm font-medium hover:bg-blue-800">
          <HiOutlinePlus className="w-4 h-4" /> Add Record
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="mb-4">
          <select value={selectedPatient} onChange={e => setSelectedPatient(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm">
            <option value="">All Patients</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div></div>
        ) : records.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No records found</p>
        ) : (
          <div className="space-y-4">
            {records.map(r => (
              <div key={r.id} className="border border-gray-100 rounded-xl p-5 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                      <HiOutlineClipboardDocumentList className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{getPatientName(r.patient_id)}</h3>
                      <p className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(r.id)} className="text-xs text-gray-400 hover:text-red-600 px-2 py-1 rounded-lg hover:bg-red-50">Delete</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  {r.diagnosis && (
                    <div>
                      <p className="text-gray-500 text-xs mb-1">Diagnosis</p>
                      <p className="text-gray-900">{r.diagnosis}</p>
                    </div>
                  )}
                  {r.prescription && (
                    <div>
                      <p className="text-gray-500 text-xs mb-1">Prescription</p>
                      <p className="text-gray-900">{r.prescription}</p>
                    </div>
                  )}
                  {r.notes && (
                    <div>
                      <p className="text-gray-500 text-xs mb-1">Notes</p>
                      <p className="text-gray-900">{r.notes}</p>
                    </div>
                  )}
                </div>
                {(r.vitals_bp || r.vitals_temp || r.vitals_pulse || r.vitals_weight) && (
                  <div className="mt-3 flex gap-3 flex-wrap">
                    {r.vitals_bp && <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs">BP: {r.vitals_bp}</span>}
                    {r.vitals_temp && <span className="px-2 py-1 bg-amber-50 text-amber-700 rounded-lg text-xs">Temp: {r.vitals_temp}</span>}
                    {r.vitals_pulse && <span className="px-2 py-1 bg-red-50 text-red-600 rounded-lg text-xs">Pulse: {r.vitals_pulse}</span>}
                    {r.vitals_weight && <span className="px-2 py-1 bg-green-50 text-green-700 rounded-lg text-xs">Weight: {r.vitals_weight}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Add Medical Record</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><HiOutlineXMark className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Patient</label>
                <select value={form.patient_id} onChange={e => setForm({...form, patient_id: parseInt(e.target.value)})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required>
                  <option value="">Select Patient</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Diagnosis</label>
                <textarea value={form.diagnosis} onChange={e => setForm({...form, diagnosis: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" rows={2} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Prescription</label>
                <textarea value={form.prescription} onChange={e => setForm({...form, prescription: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" rows={2} />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Notes</label>
                <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Blood Pressure" value={form.vitals_bp} onChange={e => setForm({...form, vitals_bp: e.target.value})} className="px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                <input type="text" placeholder="Temperature" value={form.vitals_temp} onChange={e => setForm({...form, vitals_temp: e.target.value})} className="px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                <input type="text" placeholder="Pulse Rate" value={form.vitals_pulse} onChange={e => setForm({...form, vitals_pulse: e.target.value})} className="px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                <input type="text" placeholder="Weight" value={form.vitals_weight} onChange={e => setForm({...form, vitals_weight: e.target.value})} className="px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-blue-700 text-white rounded-xl font-medium hover:bg-blue-800 text-sm">Add Record</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
