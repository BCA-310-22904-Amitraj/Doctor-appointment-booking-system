import { Outlet, Link, NavLink } from 'react-router-dom';
import { Stethoscope, Moon, Sun, Menu, X, LogOut, User, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function MainLayout() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  const nav = [
    { to: '/', label: 'Home' },
    { to: '/doctors', label: 'Doctors' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
    { to: '/faq', label: 'FAQ' },
  ];

  const dashHref = user?.role === 'admin' ? '/admin' : user?.role === 'doctor' ? '/doctor' : '/dashboard';

  return (
    <div className="min-h-full flex flex-col">
      <header className="sticky top-0 z-40 backdrop-blur bg-white/80 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-brand-600 text-white"><Stethoscope size={18} /></span>
            Doc<span className="text-brand-600">Flix</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition ${isActive
                    ? 'text-brand-700 bg-brand-50 dark:bg-brand-900/30 dark:text-brand-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'}`}>
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={toggle} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900" aria-label="Toggle theme">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {user ? (
              <div className="relative">
                <button onClick={() => setMenu((v) => !v)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900">
                  <span className="grid place-items-center w-7 h-7 rounded-full bg-brand-600 text-white text-xs font-bold">{user.name?.[0] || 'U'}</span>
                  <span className="text-sm hidden sm:inline">{user.name}</span>
                  <ChevronDown size={14} />
                </button>
                {menu && (
                  <div className="absolute right-0 mt-2 w-48 card p-1 text-sm">
                    <Link to={dashHref} onClick={() => setMenu(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><User size={14}/> Dashboard</Link>
                    <button onClick={() => { logout(); setMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-red-600"><LogOut size={14}/> Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="btn-ghost px-3 py-2 text-sm">Sign in</Link>
             
              </div>
            )}
            <button className="md:hidden p-2" onClick={() => setOpen(true)}><Menu /></button>
          </div>
        </div>

        {open && (
          <div className="md:hidden fixed inset-0 bg-black/40 z-50" onClick={() => setOpen(false)}>
            <div className="absolute right-0 top-0 h-full w-72 bg-white dark:bg-slate-950 p-5" onClick={(e) => e.stopPropagation()}>
              <button className="float-right p-2" onClick={() => setOpen(false)}><X /></button>
              <div className="mt-10 flex flex-col gap-2">
                {nav.map((n) => (
                  <NavLink key={n.to} to={n.to} end={n.to === '/'} onClick={() => setOpen(false)}
                    className={({ isActive }) => `px-3 py-2 rounded-lg ${isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30' : 'hover:bg-slate-100 dark:hover:bg-slate-900'}`}>
                    {n.label}
                  </NavLink>
                ))}
                {!user && (
                  <>
                    <Link to="/login" onClick={() => setOpen(false)} className="btn-ghost mt-3">Sign in</Link>

                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1"><Outlet /></main>

      <footer className="border-t border-slate-200 dark:border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid sm:grid-cols-3 gap-8 text-sm">
          <div>
            <div className="flex items-center gap-2 font-bold"><Stethoscope size={16} className="text-brand-600"/> Doc Flix</div>
            <p className="mt-2 text-slate-600 dark:text-slate-400">Book trusted doctors online. Faster, simpler, transparent.</p>
          </div>
          <div>
            <div className="font-semibold mb-2">Product</div>
            <ul className="space-y-1 text-slate-600 dark:text-slate-400">
              <li><Link to="/doctors">Find doctors</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/admin/login">Admin</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold mb-2">Legal</div>
            <ul className="space-y-1 text-slate-600 dark:text-slate-400">
              <li>Terms</li><li>Privacy</li>
            </ul>
          </div>
        </div>
        <div className="text-center text-xs text-slate-500 pb-6">© {new Date().getFullYear()} Doc Flix</div>
      </footer>
    </div>
  );
}
