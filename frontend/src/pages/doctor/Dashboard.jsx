import { useEffect, useState } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { apptApi } from '../../services/endpoints.js';
import { Link } from 'react-router-dom';

export default function Dashboard() {

  const [appts, setAppts] = useState([]);

  useEffect(() => {

    const loadAppointments = async () => {

      try {

        const data = await apptApi.list();

        setAppts(
          Array.isArray(data)
            ? data
            : []
        );

      } catch (err) {

        console.log(err);

      }
    };

    loadAppointments();

  }, []);

  const today = new Date()
    .toISOString()
    .split('T')[0];

  const safeAppts = Array.isArray(appts)
    ? appts
    : [];

  const totalAppointments =
    safeAppts.length;

  const totalPendingCount =
    safeAppts.filter(
      (a) =>
        a.appointment_status ===
        'pending'
    ).length;

  const todayCount =
    safeAppts.filter(
      (a) => a.date === today
    ).length;

  const completedCount =
    safeAppts.filter(
      (a) =>
        a.appointment_status ===
        'completed'
    ).length;

  const cancelledCount =
    safeAppts.filter(
      (a) =>
        a.appointment_status ===
        'cancelled'
    ).length;

    const totalRevenue = safeAppts.reduce((sum, a) => {
      if (a.appointment_status === 'booked' || a.appointment_status === 'completed') {
        return sum + Number(a.amount || 0);
      }
      return sum;
    }
    ,0);


  return (
   <div>
  <h1 className="text-2xl font-bold">Doctor Dashboard</h1>

  <p className="text-slate-500 mt-1">
    Manage your appointments and availability.
  </p>

  <div className="grid sm:grid-cols-4 gap-5 mt-6">

    <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-5 text-white shadow-lg">
      <Link to="/doctor/appointments" >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90">Total Appointments</p>
          <h2 className="text-3xl font-bold mt-1">{safeAppts.length}</h2>
        </div>
        <div className="bg-white/20 p-3 rounded-xl">
          <Calendar size={24}/>
        </div>
      </div>
      </Link>
    </div>

    <div className="bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl p-5 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90">Today's Appointments</p>
          <h2 className="text-3xl font-bold mt-1">{todayCount}</h2>
        </div>
        <div className="bg-white/20 p-3 rounded-xl">
          <Clock size={24}/>
        </div>
      </div>
    </div>

     <div className="bg-gradient-to-r from-blue-400 to-orange-500 rounded-2xl p-5 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90">Today Pending Appointments</p>
          <h2 className="text-3xl font-bold mt-1">{totalPendingCount}</h2>
        </div>
        <div className="bg-white/20 p-3 rounded-xl">
          <Clock size={24}/>
        </div>
      </div>
    </div>

    <div className="bg-gradient-to-r from-emerald-500 to-green-600 rounded-2xl p-5 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90">Completed</p>
          <h2 className="text-3xl font-bold mt-1">{completedCount}</h2>
        </div>
        <div className="bg-white/20 p-3 rounded-xl">
          <CheckCircle2 size={24}/>
        </div>
      </div>
    </div>

    <div className="bg-gradient-to-r from-rose-500 to-red-600 rounded-2xl p-5 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90">Cancelled</p>
          <h2 className="text-3xl font-bold mt-1">{cancelledCount}</h2>
        </div>
        <div className="bg-white/20 p-3 rounded-xl">
          <XCircle size={24}/>
        </div>
      </div>
    </div>


    <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-5 text-white shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90">Total Revenue</p>
          <h2 className="text-3xl font-bold mt-1">₹{totalRevenue.toFixed(2)}</h2>
        </div>
        <div className="bg-white/20 p-3 rounded-xl">
          <XCircle size={24}/>
        </div>
      </div>
    </div>


  </div>
</div>
  );
}
function Stat({ icon: I, label, value }) {
  return (<div className="card p-5"><div className="grid place-items-center w-10 h-10 rounded-lg bg-brand-100 text-brand-700"><I size={18}/></div><div className="mt-3 text-2xl font-bold">{value}</div><div className="text-xs text-slate-500">{label}</div></div>);
}
