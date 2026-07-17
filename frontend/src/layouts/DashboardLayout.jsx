import { NavLink, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, Calendar, User, Stethoscope, Clock, Users, UserCheck, Tag, Star, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const links = {
  user: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/appointments', label: 'Appointments', icon: Calendar },
    { to: '/dashboard/profile', label: 'Profile', icon: User },
  ],
  doctor: [
    { to: '/doctor', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/doctor/appointments', label: 'Appointments', icon: Calendar },
    { to: '/doctor/slots', label: 'Availability', icon: Clock },
    { to: '/doctor/profile', label: 'Profile', icon: User },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/doctors', label: 'Doctors', icon: UserCheck },
    { to: '/admin/appointments', label: 'Appointments', icon: Calendar },

    { to: '/admin/reviews', label: 'Reviews', icon: Star },

  ],
};

export default function DashboardLayout({ role }) {
  const { user, logout } = useAuth();
  const navs = links[role] || [];
  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <aside className="w-64 hidden md:flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
       
        <nav className="flex-1 flex flex-col gap-1">
          {navs.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium ${isActive
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              <l.icon size={16}/> {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-200 dark:border-slate-800 pt-3 mt-3 text-sm">
          <div className="px-3 py-1 text-slate-500">{user?.email}</div>
          <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"><LogOut size={14}/> Logout</button>
        </div>
      </aside>
      <main className="flex-1 p-4 sm:p-8 overflow-x-hidden"><Outlet /></main>
    </div>
  );
}
