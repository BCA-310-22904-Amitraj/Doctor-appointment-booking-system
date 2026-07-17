import { useState } from 'react';
import toast from 'react-hot-toast';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-10">
      <div>
        <h1 className="text-3xl font-bold">Get in touch</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">Questions, feedback, partnerships — we're listening.</p>
        <ul className="mt-6 space-y-3 text-sm">
          <li className="flex items-center gap-2"><Mail size={16} className="text-brand-600"/> support@docflix.com</li>
          <li className="flex items-center gap-2"><Phone size={16} className="text-brand-600"/> +91 8116068105 </li>
          <li className="flex items-center gap-2"><MapPin size={16} className="text-brand-600"/> patliputra industrial area</li>
        </ul>
      </div>
      <form className="card p-6 space-y-3" onSubmit={(e) => { e.preventDefault(); toast.success('Message sent!'); setForm({ name: '', email: '', message: '' }); }}>
        <input required className="input" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/>
        <input required type="email" className="input" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/>
        <textarea required rows={5} className="input" placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}/>
        <button className="btn-primary w-full">Send message</button>
      </form>
    </div>
  );
}
