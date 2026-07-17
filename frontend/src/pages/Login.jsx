import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { Stethoscope } from 'lucide-react';

export default function Login() {
  const { login, loading } = useAuth();
   const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const u = await login(form);
      toast.success(`Welcome back, ${u.name}`);
      const target = loc.state?.from || (u.role === 'admin' ? '/admin' : u.role === 'doctor' ? '/doctor' : '/dashboard');
      navigate(target, { replace: true });
    } catch (e) {
      toast.error(e.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-[80vh] grid place-items-center px-4 py-10">
      <div className="card w-full max-w-md p-8">
        <div className="flex items-center gap-2 font-bold text-lg">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-brand-600 text-white"><Stethoscope size={18}/></span>
          Sign in
        </div>
        <p className="text-sm text-slate-500 mt-1">Welcome back to Docflix.</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <input className="input" type="email" required placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/>
         <div className="relative">
  <input
    className="input w-full pr-16"
    type={showPassword ? 'text' : 'password'}
    required
    placeholder="Password"
    value={form.password}
    onChange={(e) =>
      setForm({ ...form, password: e.target.value })
    }
  />

  <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-brand-600 font-medium"
  >
    {showPassword ? 'Hide' : 'Show'}
  </button>
</div>
          <button className="btn-primary w-full" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="text-sm text-slate-500 mt-4 text-center">
        <Link to="/forgot-password" className="text-brand-600 font-medium">Forget Password?</Link>
        </p>
        <p className="text-sm text-slate-500 mt-4 text-center">
          New here? <Link to="/signup" className="text-brand-600 font-medium">Create an account</Link>
        </p>
        <div className="mt-4 text-xs text-slate-400 text-center">
          Demo: Xyz@example.com / password123 / doctor name: Dr doc flix
        </div>
      </div>
    </div>
  );
}
