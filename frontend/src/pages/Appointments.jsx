import { useState, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineXMark, HiOutlineCalendar } from 'react-icons/hi2';

const emptyForm = { patient_id: '', doctor_id: '', appointment_date: '', appointment_time: '', appointment_type: 'consultation', notes: '' };

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = () => {
    const params = statusFilter ? `?status_filter=${statusFilter}` : '';
    api.get(`/appointments${params}`).then(res => { setAppointments(res.data); setLoading(false); });
  };

  useEffect(() => {
    api.get('/patients').then(res => setPatients(res.data));
    api.get('/doctors').then(res => setDoctors(res.data));
  }, []);

  useEffect(() => { fetchAppointments(); }, [statusFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/appointments', form);
      toast.success('Appointment booked');
      setShowModal(false);
      setForm(emptyForm);
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error booking appointment');
    }
  };

  const updateStatus = async (id, status) => {
    await api.put(`/appointments/${id}`, { status });
    toast.success(`Appointment ${status}`);
    fetchAppointments();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this appointment?')) return;
    await api.delete(`/appointments/${id}`);
    toast.success('Appointment deleted');
    fetchAppointments();
  };

  const statusColors = {
    scheduled: 'bg-blue-50 text-blue-700',
    completed: 'bg-green-50 text-green-700',
    cancelled: 'bg-red-50 text-red-600',
    no_show: 'bg-gray-100 text-gray-600',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-500 text-sm mt-1">Schedule and manage appointments</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-700 text-white rounded-xl text-sm font-medium hover:bg-blue-800">
          <HiOutlinePlus className="w-4 h-4" /> Book Appointment
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex gap-2 mb-4">
          {['', 'scheduled', 'completed', 'cancelled', 'no_show'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${statusFilter === s ? 'bg-blue-700 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {s ? s.replace('_', ' ').charAt(0).toUpperCase() + s.replace('_', ' ').slice(1) : 'All'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div></div>
        ) : appointments.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No appointments found</p>
        ) : (
          <div className="space-y-3">
            {appointments.map(a => (
              <div key={a.id} className="border border-gray-100 rounded-xl p-4 hover:shadow-sm transition-shadow flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center">
                  <HiOutlineCalendar className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-gray-900">
                      {a.patient?.first_name} {a.patient?.last_name}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs capitalize ${statusColors[a.status] || ''}`}>{a.status}</span>
                  </div>
                  <p className="text-sm text-gray-500">
                    Dr. {a.doctor?.first_name} {a.doctor?.last_name} &middot; {a.appointment_date} at {a.appointment_time?.substring(0, 5)}
                  </p>
                  <p className="text-xs text-gray-400 capitalize mt-0.5">{a.appointment_type?.replace('_', ' ')}{a.notes ? ` - ${a.notes}` : ''}</p>
                </div>
                <div className="flex items-center gap-1">
                  {a.status === 'scheduled' && (
                    <>
                      <button onClick={() => updateStatus(a.id, 'completed')} className="px-2 py-1 text-xs bg-green-50 text-green-700 rounded-lg hover:bg-green-100">Complete</button>
                      <button onClick={() => updateStatus(a.id, 'cancelled')} className="px-2 py-1 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100">Cancel</button>
                    </>
                  )}
                  <button onClick={() => handleDelete(a.id)} className="px-2 py-1 text-xs text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Book Appointment</h2>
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
                <label className="text-xs text-gray-500 mb-1 block">Doctor</label>
                <select value={form.doctor_id} onChange={e => setForm({...form, doctor_id: parseInt(e.target.value)})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required>
                  <option value="">Select Doctor</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.first_name} {d.last_name} ({d.specialization})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Date</label>
                  <input type="date" value={form.appointment_date} onChange={e => setForm({...form, appointment_date: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Time</label>
                  <input type="time" value={form.appointment_time} onChange={e => setForm({...form, appointment_time: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Type</label>
                <select value={form.appointment_type} onChange={e => setForm({...form, appointment_type: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm">
                  <option value="consultation">Consultation</option>
                  <option value="follow_up">Follow Up</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>
              <textarea placeholder="Notes (optional)" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" rows={2} />
              <button type="submit" className="w-full py-2.5 bg-blue-700 text-white rounded-xl font-medium hover:bg-blue-800 text-sm">Book Appointment</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
