import { useEffect, useState } from 'react';
import { specApi } from '../../services/endpoints.js';
import toast from 'react-hot-toast';

export default function Categories() {
  const [rows, setRows] = useState([]);
  const [name, setName] = useState('');
  const load = () => specApi.list().then(setRows);
  useEffect(() => { load(); }, []);
  const add = async (e) => {
    e.preventDefault();
    try { await specApi.create({ name }); setName(''); load(); toast.success('Added'); } catch { toast.error('Failed'); }
  };
  const del = async (id) => { await specApi.remove(id); load(); };
  return (
    <div>
      <h1 className="text-2xl font-bold">Specializations</h1>
      <form onSubmit={add} className="card p-4 mt-6 flex gap-2 max-w-md">
        <input required className="input" placeholder="New specialization" value={name} onChange={(e) => setName(e.target.value)}/>
        <button className="btn-primary">Add</button>
      </form>
      <div className="grid sm:grid-cols-3 gap-3 mt-6">
        {rows.map((s) => (
          <div key={s.id} className="card p-4 flex items-center justify-between">
            <span>{s.name}</span>
            <button onClick={() => del(s.id)} className="text-xs text-rose-600">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
