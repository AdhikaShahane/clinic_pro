import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { HiOutlineUserGroup, HiOutlineCalendar, HiOutlineClock, HiOutlineCheckCircle } from 'react-icons/hi2';
import { FaStethoscope } from 'react-icons/fa';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then(res => {
      setStats(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div></div>;

  const cards = [
    { label: 'Total Patients', value: stats?.total_patients || 0, icon: HiOutlineUserGroup, color: 'bg-blue-50 text-blue-600', link: '/patients' },
    { label: 'Total Doctors', value: stats?.total_doctors || 0, icon: FaStethoscope, color: 'bg-green-50 text-green-600', link: '/doctors' },
    { label: 'Today\'s Appointments', value: stats?.today_appointments || 0, icon: HiOutlineCalendar, color: 'bg-purple-50 text-purple-600', link: '/appointments' },
    { label: 'Pending', value: stats?.pending_appointments || 0, icon: HiOutlineClock, color: 'bg-amber-50 text-amber-600', link: '/appointments' },
    { label: 'Completed Today', value: stats?.completed_today || 0, icon: HiOutlineCheckCircle, color: 'bg-emerald-50 text-emerald-600', link: '/appointments' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of your clinic operations</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color, link }) => (
          <Link key={label} to={link} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm text-gray-500">{label}</p>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Upcoming Appointments</h2>
          <Link to="/appointments" className="text-sm text-blue-700 hover:underline">View All</Link>
        </div>
        {stats?.upcoming_appointments?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Patient</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Doctor</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Time</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.upcoming_appointments.map(appt => (
                  <tr key={appt.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4">{appt.patient?.first_name} {appt.patient?.last_name}</td>
                    <td className="py-3 px-4">Dr. {appt.doctor?.first_name} {appt.doctor?.last_name}</td>
                    <td className="py-3 px-4">{appt.appointment_date}</td>
                    <td className="py-3 px-4">{appt.appointment_time?.substring(0, 5)}</td>
                    <td className="py-3 px-4"><span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs capitalize">{appt.appointment_type?.replace('_', ' ')}</span></td>
                    <td className="py-3 px-4"><span className="px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs capitalize">{appt.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-400 text-center py-8">No upcoming appointments</p>
        )}
      </div>
    </div>
  );
}
