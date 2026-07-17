import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { apptApi } from '../../services/endpoints.js';

export default function Dashboard() {
  const [appts, setAppts] = useState([]);
  useEffect(() => {

  apptApi.list()
    .then((data) => {

      console.log("Appointments API:", data);

      setAppts(data);

    })
    .catch((err) => {

      console.log(err);

      setAppts([]);

    });

}, []);
const safeAppts = Array.isArray(appts) ? appts : [];

const upcoming = safeAppts.filter(
  (a) => a.appointment_status === 'pending'
).length;

const done = safeAppts.filter(
  (a) => a.appointment_status === 'completed'
).length;

const cancelled = safeAppts.filter(
  (a) => a.appointment_status === 'cancelled'
).length;

const booked = safeAppts.filter(
  (a) => a.appointment_status === 'booked'
).length;
  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome back 👋</h1>
      <p className="text-slate-500 mt-1">Here's a snapshot of your appointments.</p>
      <div className="grid sm:grid-cols-3 gap-4 mt-6">
      
  <Stat
    icon={Calendar}
    label="Total"
    value={safeAppts.length}
    color="brand"
  />

  <Stat
    icon={Clock}
    label="Pending"
    value={upcoming}
    color="amber"
  />

  <Stat
    icon={CheckCircle2}
    label="Completed"
    value={done}
    color="emerald"
  />

  <Stat
    icon={CheckCircle2}
    label="Cancelled"
    value={cancelled}
    color="red"
  />

      </div>
      <div className="mt-8 flex gap-3">
        <Link to="/doctors" className="btn-primary">Book new appointment</Link>
        <Link to="/dashboard/appointments" className="btn-ghost">Manage appointments</Link>
      </div>
    </div>
  );
}
function Stat({ icon: I, label, value, color }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`grid place-items-center w-12 h-12 rounded-xl bg-${color}-100 text-${color}-700`}><I size={20}/></div>
      <div><div className="text-2xl font-bold">{value}</div><div className="text-xs text-slate-500">{label}</div></div>
    </div>
  );
}
