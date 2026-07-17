import { useEffect, useState } from 'react';
import { adminApi } from '../../services/endpoints.js';
import toast from 'react-hot-toast';

export default function Users() {
  const [rows, setRows] = useState([]);
  const load = () => adminApi.users().then(setRows);
  useEffect(() => { load(); }, []);
  const block = async (id) => { await adminApi.blockUser(id); toast.success('Updated'); load(); };
  const del = async (id) => { if (!confirm('Delete user?')) return; await adminApi.deleteUser(id); toast.success('Deleted'); load(); };
  return (
    <div>
      <h1 className="text-2xl font-bold">Users</h1>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900/50 text-left">
            <tr><th className="p-3">Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Joined</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="p-3 font-medium">{u.name}</td><td>{u.email}</td><td>{u.phone || '—'}</td>
                <td>{u.blocked ? <span className="chip !bg-rose-100 !text-rose-700">Blocked</span> : <span className="chip !bg-emerald-100 !text-emerald-700">Active</span>}</td>
                <td>{u.created_at?.slice(0, 10)}</td>
                <td className="text-right pr-3">
                  <button onClick={() => block(u.id)} className="text-xs text-amber-600 mr-3">{u.blocked ? 'Unblock' : 'Block'}</button>
                  <button onClick={() => del(u.id)} className="text-xs text-rose-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
