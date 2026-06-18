import { useState, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineMagnifyingGlass, HiOutlineXMark } from 'react-icons/hi2';

const emptyForm = { first_name: '', last_name: '', email: '', phone: '', specialization: '', license_number: '', consultation_fee: 0 };

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const fetchDoctors = () => {
    api.get(`/doctors?search=${search}`).then(res => { setDoctors(res.data); setLoading(false); });
  };

  useEffect(() => { fetchDoctors(); }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/doctors/${editing.id}`, form);
        toast.success('Doctor updated');
      } else {
        await api.post('/doctors', form);
        toast.success('Doctor added');
      }
      setShowModal(false);
      setForm(emptyForm);
      setEditing(null);
      fetchDoctors();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error');
    }
  };

  const handleEdit = (d) => {
    setEditing(d);
    setForm({ first_name: d.first_name, last_name: d.last_name, email: d.email, phone: d.phone,
      specialization: d.specialization, license_number: d.license_number, consultation_fee: d.consultation_fee });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this doctor?')) return;
    await api.delete(`/doctors/${id}`);
    toast.success('Doctor deleted');
    fetchDoctors();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
          <p className="text-gray-500 text-sm mt-1">Manage doctor profiles & schedules</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(emptyForm); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-700 text-white rounded-xl text-sm font-medium hover:bg-blue-800">
          <HiOutlinePlus className="w-4 h-4" /> Add Doctor
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="relative mb-4">
          <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search doctors..." />
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div></div>
        ) : doctors.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No doctors found</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctors.map(d => (
              <div key={d.id} className="border border-gray-100 rounded-xl p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-12 h-12 bg-green-50 text-green-700 rounded-xl flex items-center justify-center text-lg font-bold">
                    {d.first_name[0]}{d.last_name[0]}
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => handleEdit(d)} className="p-1.5 text-gray-400 hover:bg-blue-50 hover:text-blue-600 rounded-lg"><HiOutlinePencil className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(d.id)} className="p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 rounded-lg"><HiOutlineTrash className="w-4 h-4" /></button>
                  </div>
                </div>
                <h3 className="font-semibold text-gray-900">Dr. {d.first_name} {d.last_name}</h3>
                <p className="text-sm text-blue-600 mb-2">{d.specialization}</p>
                <div className="space-y-1 text-xs text-gray-500">
                  <p>{d.email}</p>
                  <p>{d.phone}</p>
                  <p>License: {d.license_number}</p>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-900">Rs. {d.consultation_fee}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${d.is_available ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                    {d.is_available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{editing ? 'Edit Doctor' : 'Add Doctor'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><HiOutlineXMark className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="First Name" value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} className="px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required />
                <input type="text" placeholder="Last Name" value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} className="px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required />
              </div>
              <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required />
              <input type="tel" placeholder="Phone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required />
              <input type="text" placeholder="Specialization" value={form.specialization} onChange={e => setForm({...form, specialization: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="License Number" value={form.license_number} onChange={e => setForm({...form, license_number: e.target.value})} className="px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required />
                <input type="number" placeholder="Consultation Fee" value={form.consultation_fee} onChange={e => setForm({...form, consultation_fee: parseFloat(e.target.value) || 0})} className="px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-blue-700 text-white rounded-xl font-medium hover:bg-blue-800 text-sm">{editing ? 'Update Doctor' : 'Add Doctor'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
