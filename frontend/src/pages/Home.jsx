import { Link, useNavigate } from 'react-router-dom';
import { Search, Calendar, ShieldCheck, Clock, Star, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import useDoctors from '../hooks/useDoctors.js';
import DoctorCard from '../components/DoctorCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Skeleton from '../components/Skeleton.jsx';
// import { mockSpecializations, mockTestimonials } from '../data/mock.js';

export default function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const { doctors, loading } = useDoctors({ limit: 4 });

  
  const SPECIALIZATIONS = [
  {
    id: 1,
    name: 'Cardiologist',
    icon: '❤️'
  },
  {
    id: 2,
    name: 'Dermatologist',
    icon: '🧴'
  },
  {
    id: 3,
    name: 'Neurologist',
    icon: '🧠'
  },
  {
    id: 4,
    name: 'Dentist',
    icon: '🦷'
  },
  {
    id: 5,
    name: 'Pediatrician',
    icon: '👶'
  },
  {
    id: 6,
    name: 'Orthopedic',
    icon: '🦴'
  },
  {
    id: 7,
    name: 'Gynecologist',
    icon: '🩺'
  },
  {
    id: 8,
    name: 'Psychiatrist',
    icon: '😊'
  }
];

const TESTIMONIALS = [
  {
    id: 1,
    rating: 5,
    text: 'Excellent doctors and very smooth appointment booking experience.',
    name: 'Rahul Sharma'
  },
  {
    id: 2,
    rating: 5,
    text: 'Found the best dermatologist within minutes. Highly recommended.',
    name: 'Priya Singh'
  },
  {
    id: 3,
    rating: 4,
    text: 'Clean UI, fast booking and verified specialists.',
    name: 'Aman Verma'
  }
];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-white dark:from-brand-950/40 dark:via-slate-950 dark:to-slate-950" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 grid lg:grid-cols-2 gap-10 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="chip">Trusted by 50,000+ patients</span>
            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight">
              Book trusted doctors <span className="text-brand-600">in minutes</span>.
            </h1>
            <p className="mt-4 text-lg text-slate-600 dark:text-slate-300 max-w-xl">
              Compare specialists by ratings, fees, and availability — then book instantly.
              No phone tag, no waiting on hold.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); navigate(`/doctors?search=${encodeURIComponent(q)}`); }}
              className="mt-6 flex items-center gap-2 max-w-xl card p-2">
              <Search className="ml-2 text-slate-400" size={18}/>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search doctors, specialties, clinics…"
                     className="flex-1 bg-transparent outline-none px-2 py-2 text-sm"/>
              <button className="btn-primary text-sm">Search</button>
            </form>
            <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-500"/> Verified specialists</span>
              <span className="flex items-center gap-2"><Clock size={16} className="text-brand-600"/> Instant confirmation</span>
              <span className="flex items-center gap-2"><Star size={16} className="text-amber-500"/> Real patient reviews</span>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative">
            <div className="aspect-square rounded-3xl bg-gradient-to-br from-brand-200 to-brand-600 p-1 shadow-soft">
              <img src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=900" alt="Doctor" className="w-full h-full object-cover rounded-3xl" />
            </div>
            <div className="absolute -bottom-4 -left-4 card p-3 flex items-center gap-3">
              <div className="grid place-items-center w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700"><Calendar size={18}/></div>
              <div className="text-xs"><div className="font-semibold">12,400+</div><div className="text-slate-500">Appointments booked this week</div></div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Specializations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold">Browse by specialty</h2>
          <Link to="/doctors" className="text-sm text-brand-600 inline-flex items-center gap-1">View all <ArrowRight size={14}/></Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
         
  {SPECIALIZATIONS.map((s) => (

    <Link
      key={s.id}
      to={`/doctors?specialization=${encodeURIComponent(s.name)}`}
      className="card p-4 text-center hover:border-brand-400 hover:shadow-soft transition"
    >

      <div className="text-3xl">
        {s.icon}
      </div>

      <div className="text-xs mt-2 font-medium">
        {s.name}
      </div>

    </Link>

  ))}
        </div>
      </section>

      {/* Featured doctors */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold">Featured doctors</h2>
          <Link to="/doctors" className="text-sm text-brand-600 inline-flex items-center gap-1">All doctors <ArrowRight size={14}/></Link>
        </div>
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-80"/>)}
          </div>
        ) : doctors.length === 0 ? (
          <EmptyState title="No doctors available" message="Doctors will appear here once they sign up." />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(Array.isArray(doctors) ? doctors : [])
  .slice(0, 4)
  .map((d) => <DoctorCard key={d.id} doctor={d} />)}
          </div>
        )}
      </section>

      {/* Testimonials */}
           <section className="bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center">What patients say</h2>
          <div className="mt-8 grid md:grid-cols-3 gap-5">
            
  {TESTIMONIALS.map((t) => (

    <div
      key={t.id}
      className="card p-5"
    >

      <div className="flex gap-0.5 text-amber-500">

        {Array.from({
          length: t.rating
        }).map((_, i) => (

          <Star
            key={i}
            size={14}
            className="fill-amber-400"
          />

        ))}

      </div>

      <p className="mt-3 text-sm">
        {t.text}
      </p>

      <div className="mt-3 text-xs text-slate-500">
        — {t.name}
      </div>

    </div>

  ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold">Ready to feel better, faster?</h2>
        <p className="mt-3 text-slate-600 dark:text-slate-300">Create a free account and book your first appointment in under a minute.</p>
        <Link to="/signup" className="btn-primary mt-6 inline-flex">Get started</Link>
      </section>
    </div>
  );
}
