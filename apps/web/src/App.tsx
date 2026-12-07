import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { Activity, Building2, ClipboardList, LayoutDashboard, LogOut, Menu, Moon, Package, Sun, Truck, Wheat } from 'lucide-react';
import { clearSession, getUser, type SessionUser } from './lib/api';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Donations from './pages/Donations';
import Requests from './pages/Requests';
import Organizations from './pages/Organizations';
import Collections from './pages/Collections';
import Impact from './pages/Impact';

type Theme = 'light' | 'dark';

function App() {
  const [user, setUser] = useState<SessionUser | null>(getUser());
  const [theme, setTheme] = useState<Theme>(() => {
    try { return localStorage.getItem('foodbridge-theme') === 'dark' ? 'dark' : 'light'; }
    catch { return 'light'; }
  });
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('foodbridge-theme', theme); } catch { /* Session-only fallback. */ }
  }, [theme]);

  useEffect(() => {
    if (user && location.pathname === '/') navigate('/dashboard');
  }, [user, location.pathname, navigate]);

  const toggleTheme = () => setTheme(current => current === 'light' ? 'dark' : 'light');
  const logout = () => { clearSession(); setUser(null); navigate('/login'); };

  return <Routes>
    <Route path="/login" element={<AuthPage mode="login" onAuth={u => { setUser(u); navigate('/dashboard'); }} theme={theme} onToggleTheme={toggleTheme} />} />
    <Route path="/register" element={<AuthPage mode="register" onAuth={u => { setUser(u); navigate('/dashboard'); }} theme={theme} onToggleTheme={toggleTheme} />} />
    <Route path="/*" element={user ? <Shell user={user} onLogout={logout} theme={theme} onToggleTheme={toggleTheme} /> : <Navigate to="/login" replace />} />
  </Routes>;
}

function Shell({ user, onLogout, theme, onToggleTheme }: {
  user: SessionUser; onLogout: () => void; theme: Theme; onToggleTheme: () => void;
}) {
  const [mobile, setMobile] = useState(false);
  const location = useLocation();
  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/donations', label: 'Food donations', icon: Package },
    { to: '/requests', label: 'Requests', icon: ClipboardList },
    { to: '/organizations', label: 'Organizations', icon: Building2 },
    { to: '/collections', label: 'Collections', icon: Truck },
    { to: '/impact', label: 'Impact reports', icon: Activity }
  ];
  const allowed = navItems.filter(x =>
    user.role === 'ADMIN' ||
    (user.role === 'DONOR' && ['/dashboard', '/donations', '/requests', '/collections', '/impact'].includes(x.to)) ||
    (user.role === 'NGO' && ['/dashboard', '/donations', '/requests', '/organizations', '/collections', '/impact'].includes(x.to)) ||
    (user.role === 'VOLUNTEER' && ['/dashboard', '/collections'].includes(x.to))
  );

  return <div className="min-h-screen">
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-5 lg:px-8 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button className="lg:hidden" onClick={() => setMobile(!mobile)} aria-label="Toggle navigation"><Menu /></button>
        <div className="bg-forest text-white rounded-lg p-2"><Wheat size={20} /></div>
        <div className="font-bold text-forest">FoodBridge <span className="text-slate-400 font-normal">Nigeria</span></div>
      </div>
      <div className="flex items-center gap-3 sm:gap-4">
        <span className="hidden sm:block text-xs text-slate-500">Anambra State pilot</span>
        <button type="button" onClick={onToggleTheme} className="rounded-full border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
        <div className="w-9 h-9 rounded-full bg-leaf/10 text-leaf flex items-center justify-center font-bold">{user.fullName.slice(0, 1).toUpperCase()}</div>
        <div className="hidden sm:block"><div className="text-sm font-semibold">{user.fullName}</div><div className="text-xs text-slate-500">{user.role}</div></div>
        <button onClick={onLogout} title="Sign out" aria-label="Sign out" className="text-slate-500 hover:text-red-600"><LogOut size={19} /></button>
      </div>
    </header>
    <div className="max-w-[1440px] mx-auto flex">
      <aside className={`${mobile ? 'block' : 'hidden'} lg:block w-64 shrink-0 p-5 min-h-[calc(100vh-64px)] bg-white border-r border-slate-100`}>
        <div className="text-[11px] font-bold tracking-widest text-slate-400 mb-3 px-3">WORKSPACE</div>
        {allowed.map(n => <Link onClick={() => setMobile(false)} key={n.to} to={n.to} className={`nav-link ${location.pathname === n.to ? 'active' : ''}`}><n.icon size={18} />{n.label}</Link>)}
        <div className="mt-10 panel p-4 bg-cream">
          <div className="text-sm font-bold">Our shared mission</div>
          <p className="text-xs leading-5 text-slate-500 mt-2">Rescue surplus food. Strengthen communities. Reduce waste.</p>
          <div className="tag mt-3">SDG 2 · Zero Hunger</div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-5 lg:p-8">
        <Routes>
          <Route path="/dashboard" element={<Dashboard user={user} />} />
          <Route path="/donations" element={<Donations user={user} />} />
          <Route path="/requests" element={<Requests user={user} />} />
          <Route path="/organizations" element={<Organizations user={user} />} />
          <Route path="/collections" element={<Collections user={user} />} />
          <Route path="/impact" element={<Impact user={user} />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  </div>;
}

export default App;
