import { useEffect, useState } from 'react';
import { adminApi, doctorApi } from '../../services/endpoints.js';
import toast from 'react-hot-toast';
import { Plus, X } from 'lucide-react';

export default function Doctors() {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', specialization: '', fees: 0 });
  const load = () => adminApi.doctors().then(setRows);
  useEffect(() => { load(); }, []);
  const create = async (e) => {
    e.preventDefault();
    try { await doctorApi.create(form); toast.success('Doctor added'); setOpen(false); setForm({ name: '', email: '', password: '', specialization: '', fees: 0 }); load(); }
    catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };
  const block = async (id) => { await adminApi.blockDoctor(id); load(); };
  const approve = async (id) => { await adminApi.approveDoctor(id); load(); };
  const del = async (id) => { if (!confirm('Delete doctor?')) return; await doctorApi.remove(id); load(); };
  return (
    <div>
      <div className="flex justify-between items-center"><h1 className="text-2xl font-bold">Doctors</h1>
        <button onClick={() => setOpen(true)} className="btn-primary text-sm"><Plus size={14}/> Add doctor</button>
      </div>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900/50 text-left">
            <tr><th className="p-3">Name</th><th>Specialization</th><th>Fees</th><th>Rating</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="p-3 font-medium">{d.name}<div className="text-xs text-slate-500">{d.email}</div></td>
                <td>{d.specialization}</td><td>₹{d.fees}</td><td>{d.rating}</td>
                <td>{d.blocked ? <span className="chip !bg-rose-100 !text-rose-700">Blocked</span> : d.approved ? <span className="chip !bg-emerald-100 !text-emerald-700">Approved</span> : <span className="chip !bg-amber-100 !text-amber-700">Pending</span>}</td>
                <td className="text-right pr-3 space-x-2">
                  {!d.approved && <button onClick={() => approve(d.id)} className="text-xs text-emerald-600">Approve</button>}
                  <button onClick={() => block(d.id)} className="text-xs text-amber-600">{d.blocked ? 'Unblock' : 'Block'}</button>
                  <button onClick={() => del(d.id)} className="text-xs text-rose-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/50 grid place-items-center z-50 p-4" onClick={() => setOpen(false)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={create} className="card p-6 w-full max-w-md space-y-3">
            <div className="flex justify-between items-center"><h3 className="font-semibold">Add doctor</h3><button type="button" onClick={() => setOpen(false)}><X size={18}/></button></div>
            <input required className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/>
            <input required type="email" className="input" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/>
            <input required type="password" className="input" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}/>
            <input className="input" placeholder="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })}/>
            <input type="number" className="input" placeholder="Fees" value={form.fees} onChange={(e) => setForm({ ...form, fees: Number(e.target.value) })}/>
            <button className="btn-primary w-full">Create</button>
          </form>
        </div>
      )}
    </div>
  );
}
