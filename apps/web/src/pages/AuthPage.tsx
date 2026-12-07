import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Moon, Sun, Wheat } from 'lucide-react';
import { api, setSession, type SessionUser } from '../lib/api';

type Theme = 'light' | 'dark';

export default function AuthPage({ mode, onAuth, theme, onToggleTheme }: {
  mode: 'login' | 'register';
  onAuth: (u: SessionUser) => void;
  theme: Theme;
  onToggleTheme: () => void;
}) {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'NGO' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const nav = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload = mode === 'login' ? { email: form.email, password: form.password } : form;
      const result = await api<{ accessToken: string; user: SessionUser }>(`/auth/${mode}`, {
        method: 'POST', body: JSON.stringify(payload),
      });
      setSession(result.accessToken, result.user);
      onAuth(result.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-cream relative">
      <button type="button" onClick={onToggleTheme}
        className="absolute top-5 right-5 z-10 rounded-full border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm hover:bg-slate-50"
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
        {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
      </button>
      <div className="hidden lg:flex bg-forest text-white p-14 flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/10 p-3"><Wheat /></div>
          <div><div className="font-bold text-xl">FoodBridge</div><div className="text-white/60 text-xs">NIGERIA</div></div>
        </div>
        <div className="max-w-lg">
          <div className="text-leaf-200 text-sm font-semibold mb-4">FOOD RESCUE. COMMUNITY IMPACT.</div>
          <h1 className="text-5xl font-bold leading-tight">Good food deserves a good destination.</h1>
          <p className="text-white/70 mt-6 text-lg leading-8">Connecting surplus food donors with verified NGOs and food banks across Anambra State.</p>
        </div>
        <div className="text-white/50 text-sm">Working toward a future with less food waste and more food access.</div>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-md panel p-8">
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="bg-forest text-white rounded-xl p-3"><Wheat /></div>
            <b className="text-xl">FoodBridge Nigeria</b>
          </div>
          <p className="text-leaf font-semibold text-sm">WELCOME TO FOODBRIDGE</p>
          <h2 className="text-3xl font-bold mt-2">{mode === 'login' ? 'Sign in' : 'Create your account'}</h2>
          <p className="text-slate-500 mt-2 mb-7 text-sm">{mode === 'login' ? 'Access your food rescue workspace.' : 'Join the network connecting surplus food to communities.'}</p>
          {mode === 'register' && <label className="block text-sm font-semibold mb-4">
            Full name
            <input required className="field mt-2" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
          </label>}
          <label className="block text-sm font-semibold mb-4">
            Email address
            <input required type="email" className="field mt-2" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </label>
          <label className="block text-sm font-semibold mb-4">
            Password
            <span className="relative block mt-2">
              <input required minLength={8} type={showPassword ? 'text' : 'password'} className="field pr-12"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
              <button type="button" onClick={() => setShowPassword(v => !v)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-leaf"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </span>
          </label>
          {mode === 'register' && <label className="block text-sm font-semibold mb-5">
            Account type
            <select className="field mt-2" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="NGO">NGO / Food bank</option><option value="DONOR">Food donor</option><option value="VOLUNTEER">Volunteer</option>
            </select>
          </label>}
          {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-4">{error}</div>}
          <button disabled={busy} className="btn btn-primary w-full disabled:opacity-60">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
          <p className="text-center text-sm text-slate-500 mt-6">
            {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
            <button type="button" className="text-leaf font-bold" onClick={() => nav(mode === 'login' ? '/register' : '/login')}>{mode === 'login' ? 'Create one' : 'Sign in'}</button>
          </p>
        </form>
      </div>
    </div>
  );
}
