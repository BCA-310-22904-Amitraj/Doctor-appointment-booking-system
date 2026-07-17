import { Link } from 'react-router-dom';
import { Star, MapPin, Briefcase } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DoctorCard({ doctor }) {
  return (
    <motion.div whileHover={{ y: -4 }} className="card overflow-hidden group">
      <div className="aspect-[4/3] bg-gradient-to-br from-brand-50 to-brand-100 dark:from-slate-800 dark:to-slate-900 relative">
        <img src={doctor.avatar} alt={doctor.name}
             className="w-full h-full object-cover group-hover:scale-105 transition" />
        <span className="chip absolute top-3 left-3">{doctor.specialization}</span>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-semibold">{doctor.name}</div>
            <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><MapPin size={12}/> {doctor.location || '—'}</div>
          </div>
          <div className="flex items-center gap-1 text-sm"><Star size={14} className="fill-amber-400 text-amber-400"/> {doctor.rating?.toFixed?.(1) || doctor.rating}</div>
        </div>
        <div className="flex items-center gap-3 mt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1"><Briefcase size={12}/> {doctor.experience}+ yrs</span>
          <span>·</span>
          <span> ₹{doctor.fees}</span>
        </div>
        <Link to={`/doctors/${doctor.id}`} className="btn-primary w-full mt-4 text-sm py-2">View profile</Link>
      </div>
    </motion.div>
  );
}
