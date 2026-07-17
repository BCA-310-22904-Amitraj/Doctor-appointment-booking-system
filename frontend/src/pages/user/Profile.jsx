import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', avatar: user?.avatar || '' });
 useEffect(() => {

  const fetchProfile = async () => {

    try {

      console.log('Fetching profile...');

      const { data } = await api.get('/users/profile');

      console.log('PROFILE DATA:', data);

      setForm((f) => ({
        ...f,
        ...data
      }));

    } catch (err) {

      console.log('PROFILE ERROR:', err);

    }
  };

  fetchProfile();

}, []);
  const save = async (e) => {
    e.preventDefault();
    try { await api.put('/users/profile', form); toast.success('Profile updated'); } catch { toast.error('Failed'); }
  };
  return (
    <div>
      <h1 className="text-2xl font-bold">Profile</h1>
      <form onSubmit={save} className="card p-6 mt-6 max-w-lg space-y-3">
        <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/>
        <input className="input" placeholder="Phone" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })}/>
       <input className="input" placeholder="Email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })}/>
        {/* <button className="btn-primary">Save changes</button> */}
      </form>
    </div>
  );
}
