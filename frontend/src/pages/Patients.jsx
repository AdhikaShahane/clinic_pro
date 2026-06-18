import { useState, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineMagnifyingGlass, HiOutlineXMark } from 'react-icons/hi2';

const emptyForm = { first_name: '', last_name: '', email: '', phone: '', date_of_birth: '', gender: 'Male', address: '', blood_group: '', emergency_contact: '' };

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const fetchPatients = () => {
    api.get(`/patients?search=${search}`).then(res => { setPatients(res.data); setLoading(false); });
  };

  useEffect(() => { fetchPatients(); }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/patients/${editing.id}`, form);
        toast.success('Patient updated');
      } else {
        await api.post('/patients', form);
        toast.success('Patient added');
      }
      setShowModal(false);
      setForm(emptyForm);
      setEditing(null);
      fetchPatients();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error saving patient');
    }
  };

  const handleEdit = (p) => {
    setEditing(p);
    setForm({ first_name: p.first_name, last_name: p.last_name, email: p.email, phone: p.phone,
      date_of_birth: p.date_of_birth || '', gender: p.gender || 'Male', address: p.address || '',
      blood_group: p.blood_group || '', emergency_contact: p.emergency_contact || '' });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this patient?')) return;
    await api.delete(`/patients/${id}`);
    toast.success('Patient deleted');
    fetchPatients();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patients</h1>
          <p className="text-gray-500 text-sm mt-1">Manage patient records</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(emptyForm); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-700 text-white rounded-xl text-sm font-medium hover:bg-blue-800 transition-colors">
          <HiOutlinePlus className="w-4 h-4" /> Add Patient
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="relative mb-4">
          <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search patients..." />
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div></div>
        ) : patients.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No patients found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Name</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Phone</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Gender</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Blood</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.map(p => (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{p.first_name} {p.last_name}</td>
                    <td className="py-3 px-4 text-gray-600">{p.email}</td>
                    <td className="py-3 px-4 text-gray-600">{p.phone}</td>
                    <td className="py-3 px-4"><span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs">{p.gender}</span></td>
                    <td className="py-3 px-4"><span className="px-2 py-0.5 bg-red-50 text-red-600 rounded-full text-xs font-medium">{p.blood_group || '-'}</span></td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(p)} className="p-1.5 text-gray-500 hover:bg-blue-50 hover:text-blue-600 rounded-lg"><HiOutlinePencil className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(p.id)} className="p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600 rounded-lg"><HiOutlineTrash className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{editing ? 'Edit Patient' : 'Add Patient'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><HiOutlineXMark className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="First Name" value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} className="px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required />
                <input type="text" placeholder="Last Name" value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} className="px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required />
              </div>
              <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required />
              <input type="tel" placeholder="Phone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" required />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Date of Birth</label>
                  <input type="date" value={form.date_of_birth} onChange={e => setForm({...form, date_of_birth: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Gender</label>
                  <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm">
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
              </div>
              <input type="text" placeholder="Address" value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Blood Group" value={form.blood_group} onChange={e => setForm({...form, blood_group: e.target.value})} className="px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                <input type="text" placeholder="Emergency Contact" value={form.emergency_contact} onChange={e => setForm({...form, emergency_contact: e.target.value})} className="px-3 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-blue-700 text-white rounded-xl font-medium hover:bg-blue-800 text-sm">{editing ? 'Update Patient' : 'Add Patient'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
