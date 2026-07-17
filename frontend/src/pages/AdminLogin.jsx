import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLogin() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: 'admin@docflix.com', password: 'admin123' });
  const submit = async (e) => {
    e.preventDefault();
    try {
      const u = await login({ ...form, role: 'admin' });
      if (u.role !== 'admin') throw new Error('Not an admin');
      toast.success('Welcome, admin');
      navigate('/admin', { replace: true });
    } catch (e) {
      toast.error(e.response?.data?.error || 'Login failed');
    }
  };
  return (
    <div className="min-h-[80vh] grid place-items-center px-4 py-10">
      <div className="card w-full max-w-md p-8">
        <div className="flex items-center gap-2 font-bold text-lg">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-slate-900 text-white"><ShieldCheck size={18}/></span>
          Admin login
        </div>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/>
          <input className="input" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}/>
          <button className="btn-primary w-full" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <div className="mt-4 text-xs text-slate-400 text-center">Demo: admin@docflix.com / admin123</div>
      </div>
    </div>
  );
}
