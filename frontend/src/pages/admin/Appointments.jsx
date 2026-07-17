import { useEffect, useState } from 'react';
import { apptApi } from '../../services/endpoints.js';
import toast from 'react-hot-toast';

export default function Appointments() {
  const [rows, setRows] = useState([]);
  const load = () => apptApi.list().then(setRows);
  useEffect(() => { load(); }, []);
  const cancel = async (id) => { await apptApi.cancel(id); toast.success('Cancelled'); load(); };
  return (
    <div>
      <h1 className="text-2xl font-bold">All appointments</h1>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900/50 text-left">
            <tr><th className="p-3">Patient</th><th>Doctor</th><th>Specialization</th><th>Date</th><th>Slot</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="p-3">{a.user_name}</td><td>{a.doctor_name}</td><td>{a.specialization}</td>
                <td>{a.date}</td><td>{a.slot}</td><td><span className="chip">{a.status}</span></td>
               
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
