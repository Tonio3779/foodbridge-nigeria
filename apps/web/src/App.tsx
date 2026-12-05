
import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { Activity, Bell, Boxes, Building2, CheckCircle2, ChevronDown, ClipboardList, HandHeart, LayoutDashboard, LogOut, Menu, Package, Plus, Search, ShieldCheck, Truck, Users, Wheat } from 'lucide-react';
import { api, clearSession, getUser, setSession, type SessionUser } from './lib/api';

type Donation = { id: string; title: string; description: string; category: string; quantity: string; availableQuantity: string; unit: string; city: string; pickupAddress: string; collectionDeadline: string; status: string; donorOrganization?: { name: string } };
type Org = { id: string; name: string; type: string; city: string; verificationStatus: string };
type Request = { id: string; status: string; requestedQuantity: string; createdAt: string; donation: Donation; ngoOrganization: Org; collection?: { id: string; status: string } };

const moneyDate = (v: string) => new Date(v).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });

function App() {
  const [user, setUser] = useState<SessionUser | null>(getUser());
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user && location.pathname === '/') navigate('/dashboard');
  }, [user, location.pathname]);

  const logout = () => {
    clearSession();
    setUser(null);
    navigate('/login');
  };

  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" onAuth={u => { setUser(u); navigate('/dashboard'); }} />} />
      <Route path="/register" element={<AuthPage mode="register" onAuth={u => { setUser(u); navigate('/dashboard'); }} />} />
      <Route path="/*" element={user ? <Shell user={user} onLogout={logout} /> : <Navigate to="/login" replace />} />
    </Routes>
  );
}

function AuthPage({ mode, onAuth }: { mode: 'login' | 'register'; onAuth: (u: SessionUser) => void }) {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'NGO' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const payload =
        mode === 'login'
          ? {
              email: form.email,
              password: form.password,
            }
          : form;

      const result = await api<{ accessToken: string; user: SessionUser }>(
        `/auth/${mode}`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );

      setSession(result.accessToken, result.user);
      onAuth(result.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-cream">
      <div className="hidden lg:flex bg-forest text-white p-14 flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/10 p-3"><Wheat /></div>
          <div>
            <div className="font-bold text-xl">FoodBridge</div>
            <div className="text-white/60 text-xs">NIGERIA</div>
          </div>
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
          <p className="text-slate-500 mt-2 mb-7 text-sm">
            {mode === 'login' ? 'Access your food rescue workspace.' : 'Join the network connecting surplus food to communities.'}
          </p>

          {mode === 'register' && (
            <label className="block text-sm font-semibold mb-4">
              Full name
              <input required className="field mt-2" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
            </label>
          )}

          <label className="block text-sm font-semibold mb-4">
            Email address
            <input required type="email" className="field mt-2" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </label>

          <label className="block text-sm font-semibold mb-4">
            Password
            <input required minLength={8} type="password" className="field mt-2" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          </label>

          {mode === 'register' && (
            <label className="block text-sm font-semibold mb-5">
              Account type
              <select className="field mt-2" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="NGO">NGO / Food bank</option>
                <option value="DONOR">Food donor</option>
                <option value="VOLUNTEER">Volunteer</option>
              </select>
            </label>
          )}

          {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-4">{error}</div>}

          <button disabled={busy} className="btn btn-primary w-full disabled:opacity-60">
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>

          <p className="text-center text-sm text-slate-500 mt-6">
            {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
            <button type="button" className="text-leaf font-bold" onClick={() => nav(mode === 'login' ? '/register' : '/login')}>
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}

function Shell({ user, onLogout }: { user: SessionUser; onLogout: () => void }) {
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
    (user.role === 'NGO' && ['/dashboard', '/donations', '/requests', '/collections', '/impact'].includes(x.to)) ||
    (user.role === 'VOLUNTEER' && ['/dashboard', '/collections'].includes(x.to))
  );

  return (
    <div className="min-h-screen">
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-5 lg:px-8 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button className="lg:hidden" onClick={() => setMobile(!mobile)}><Menu /></button>
          <div className="bg-forest text-white rounded-lg p-2"><Wheat size={20} /></div>
          <div className="font-bold text-forest">FoodBridge <span className="text-slate-400 font-normal">Nigeria</span></div>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:block text-xs text-slate-500">Anambra State pilot</span>
          <div className="w-9 h-9 rounded-full bg-leaf/10 text-leaf flex items-center justify-center font-bold">{user.fullName.slice(0, 1).toUpperCase()}</div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold">{user.fullName}</div>
            <div className="text-xs text-slate-500">{user.role}</div>
          </div>
          <button onClick={onLogout} title="Sign out" className="text-slate-500 hover:text-red-600"><LogOut size={19} /></button>
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto flex">
        <aside className={`${mobile ? 'block' : 'hidden'} lg:block w-64 shrink-0 p-5 min-h-[calc(100vh-64px)] bg-white border-r border-slate-100`}>
          <div className="text-[11px] font-bold tracking-widest text-slate-400 mb-3 px-3">WORKSPACE</div>
          {allowed.map(n => (
            <Link onClick={() => setMobile(false)} key={n.to} to={n.to} className={`nav-link ${location.pathname === n.to ? 'active' : ''}`}>
              <n.icon size={18} />{n.label}
            </Link>
          ))}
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
    </div>
  );
}

function PageTitle({ eyebrow, title, sub, action }: { eyebrow: string; title: string; sub: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
      <div>
        <div className="text-xs uppercase tracking-widest font-bold text-leaf">{eyebrow}</div>
        <h1 className="text-3xl font-bold text-slate-800 mt-2">{title}</h1>
        <p className="text-sm text-slate-500 mt-2">{sub}</p>
      </div>
      {action}
    </div>
  );
}

function Stat({ label, value, icon: Icon, detail }: { label: string; value: string | number; icon: any; detail: string }) {
  return (
    <div className="panel p-5">
      <div className="flex justify-between items-start">
        <div className="text-sm text-slate-500">{label}</div>
        <div className="p-2 rounded-xl bg-leaf/10 text-leaf"><Icon size={19} /></div>
      </div>
      <div className="text-3xl font-bold mt-3">{value}</div>
      <div className="text-xs text-slate-400 mt-2">{detail}</div>
    </div>
  );
}

function Dashboard({ user }: { user: SessionUser }) {
  const [stats, setStats] = useState<any>(null);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/impact/summary').then(setStats).catch(e => setError(e.message));
    api<Donation[]>('/donations').then(setDonations).catch(() => {});
  }, []);

  return (
    <>
      <PageTitle eyebrow="Your workspace" title={`Good day, ${user.fullName.split(' ')[0]}`} sub="Here's what's happening across your FoodBridge workspace." />
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
        <Stat label="Donation listings" value={stats?.donationListings ?? '—'} icon={Package} detail="Published food donations" />
        <Stat label="Verified organizations" value={stats?.verifiedOrganizations ?? '—'} icon={ShieldCheck} detail="Approved organizations" />
        <Stat label="Completed collections" value={stats?.completedCollections ?? '—'} icon={Truck} detail="Successfully completed" />
        <Stat label="Fulfilled requests" value={stats?.fulfilledRequests ?? '—'} icon={HandHeart} detail="Requests fulfilled" />
      </div>

      {error && <div className="panel p-4 text-amber-700 text-sm mb-5">API connection: {error}. Check that the backend is running and configured.</div>}

      <div className="grid xl:grid-cols-[1.5fr_1fr] gap-5">
        <section className="panel p-5">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="font-bold text-lg">Recent food donations</h2>
              <p className="text-xs text-slate-500 mt-1">Available listings across Anambra</p>
            </div>
            <Link to="/donations" className="text-sm font-semibold text-leaf">View all</Link>
          </div>
          {donations.length ? (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Donation</th><th>Location</th><th>Available</th><th>Status</th></tr></thead>
                <tbody>
                  {donations.slice(0, 5).map(d => (
                    <tr key={d.id}>
                      <td className="font-semibold">{d.title}<div className="text-xs text-slate-400 font-normal">{d.category.replaceAll('_', ' ')}</div></td>
                      <td>{d.city}</td>
                      <td>{d.availableQuantity} {d.unit}</td>
                      <td><span className="tag">{d.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <div className="py-10 text-center text-sm text-slate-400">No available donations yet. New listings will appear here.</div>}
        </section>

        <section className="panel p-5">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600"><HandHeart size={19} /></div>
            <h2 className="font-bold">Our impact</h2>
          </div>
          <div className="mt-6">
            <div className="text-3xl font-bold">{stats?.verifiedQuantityRedistributed ?? '0'}</div>
            <div className="text-sm text-slate-500">Verified quantity redistributed</div>
          </div>
          <div className="border-t my-5" />
          <div className="text-2xl font-bold">{stats?.verifiedEstimatedBeneficiaries ?? '0'}</div>
          <div className="text-sm text-slate-500">Estimated beneficiaries (verified records)</div>
          <p className="text-xs text-slate-400 mt-5 leading-5">Impact figures are based on verified completed collection records only.</p>
        </section>
      </div>
    </>
  );
}

function Donations({ user }: { user: SessionUser }) {
  const [items, setItems] = useState<Donation[]>([]);
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<any>({
    title: '', description: '', category: 'GRAINS', quantity: '', unit: 'kg',
    storageRequirements: '', packagingDetails: '', collectionDeadline: '',
    expiryDate: '', pickupAddress: '', city: 'Awka', state: 'Anambra', donorOrganizationId: ''
  });

  const load = () => api<Donation[]>(user.role === 'DONOR' ? '/donations/mine' : '/donations').then(setItems).catch(e => setError(e.message));

  useEffect(() => {
    load();
    api<Org[]>('/organizations/mine').then(o => {
      setOrgs(o);
      if (o[0]) setForm((f: any) => ({ ...f, donorOrganizationId: o[0].id }));
    }).catch(() => {});
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/donations', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          quantity: Number(form.quantity),
          collectionDeadline: new Date(form.collectionDeadline).toISOString(),
          expiryDate: form.expiryDate ? new Date(form.expiryDate).toISOString() : undefined
        })
      });
      setShow(false);
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const withdraw = async (id: string) => {
    try {
      await api(`/donations/${id}/withdraw`, { method: 'PATCH' });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <PageTitle eyebrow="Food inventory" title="Food donations" sub="Publish surplus food and discover available donations." action={user.role === 'DONOR' ? <button className="btn btn-primary flex items-center gap-2" onClick={() => setShow(!show)}><Plus size={17} /> Add donation</button> : null} />
      {error && <div className="bg-red-50 text-red-700 rounded-xl p-3 text-sm mb-4">{error}</div>}

      {show && (
        <form onSubmit={create} className="panel p-5 mb-5">
          <h3 className="font-bold mb-4">Create food donation</h3>
          <div className="grid md:grid-cols-2 gap-3">
            {orgs.length === 0 ? <p className="text-sm text-amber-700 md:col-span-2">Register a donor organization first in Organizations.</p> :
              <select required className="field" value={form.donorOrganizationId} onChange={e => setForm({ ...form, donorOrganizationId: e.target.value })}>
                {orgs.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>}
            <input required className="field" placeholder="Donation title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <select className="field" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              {['GRAINS', 'PRODUCE', 'DAIRY', 'BAKERY', 'CANNED_MEALS', 'COOKED_MEALS', 'PROTEIN', 'OTHER'].map(x => <option key={x}>{x}</option>)}
            </select>
            <input required className="field" placeholder="Quantity" type="number" min="0.01" step="0.01" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
            <input required className="field" placeholder="Unit (kg, packs, crates)" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} />
            <input required className="field" placeholder="Pickup address" value={form.pickupAddress} onChange={e => setForm({ ...form, pickupAddress: e.target.value })} />
            <input required className="field" placeholder="City" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
            <label className="text-xs text-slate-500">Collection deadline<input required className="field mt-1" type="datetime-local" value={form.collectionDeadline} onChange={e => setForm({ ...form, collectionDeadline: e.target.value })} /></label>
            <label className="text-xs text-slate-500">Expiry date (if applicable)<input className="field mt-1" type="date" value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })} /></label>
            <input className="field" placeholder="Storage requirements" value={form.storageRequirements} onChange={e => setForm({ ...form, storageRequirements: e.target.value })} />
            <input className="field" placeholder="Packaging details" value={form.packagingDetails} onChange={e => setForm({ ...form, packagingDetails: e.target.value })} />
            <textarea required className="field md:col-span-2" placeholder="Describe the food and condition" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex gap-2 mt-4">
            <button disabled={busy || !orgs.length} className="btn btn-primary">{busy ? 'Saving…' : 'Publish donation'}</button>
            <button type="button" className="btn btn-muted" onClick={() => setShow(false)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="panel table-wrap">
        <table>
          <thead><tr><th>Food donation</th><th>Donor</th><th>Location</th><th>Available</th><th>Deadline</th><th>Status</th>{user.role === 'DONOR' && <th>Action</th>}</tr></thead>
          <tbody>
            {items.map(d => (
              <tr key={d.id}>
                <td><b>{d.title}</b><div className="text-xs text-slate-400">{d.category.replaceAll('_', ' ')}</div></td>
                <td>{d.donorOrganization?.name || '—'}</td>
                <td>{d.city}</td>
                <td>{d.availableQuantity} {d.unit}</td>
                <td>{moneyDate(d.collectionDeadline)}</td>
                <td><span className="tag">{d.status}</span></td>
                {user.role === 'DONOR' && <td><button className="text-xs text-red-600" onClick={() => withdraw(d.id)}>Withdraw</button></td>}
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <div className="p-10 text-center text-sm text-slate-400">No donations found.</div>}
      </div>
    </>
  );
}

function Requests({ user }: { user: SessionUser }) {
  const [items, setItems] = useState<Request[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ donationId: '', ngoOrganizationId: '', requestedQuantity: '', message: '' });

  const load = () => api<Request[]>('/donation-requests/mine').then(setItems).catch(e => setError(e.message));

  useEffect(() => {
    load();
    if (user.role === 'NGO') {
      api<Donation[]>('/donations').then(setDonations);
      api<Org[]>('/organizations/mine').then(o => {
        setOrgs(o);
        if (o[0]) setForm(f => ({ ...f, ngoOrganizationId: o[0].id }));
      });
    }
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/donation-requests', { method: 'POST', body: JSON.stringify({ ...form, requestedQuantity: Number(form.requestedQuantity) }) });
      setForm(f => ({ ...f, requestedQuantity: '', message: '' }));
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const decide = async (id: string, status: string) => {
    try {
      await api(`/donation-requests/${id}/decision`, { method: 'PATCH', body: JSON.stringify({ status }) });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <PageTitle eyebrow="Donation coordination" title="Donation requests" sub="Review requests and coordinate food allocation." />
      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-4">{error}</div>}

      {user.role === 'NGO' && (
        <form onSubmit={submit} className="panel p-5 mb-5">
          <h3 className="font-bold mb-3">Request a donation</h3>
          {!orgs.length ? <p className="text-sm text-amber-700">Register and get your NGO verified before requesting food.</p> :
            <div className="grid md:grid-cols-4 gap-3">
              <select required className="field" value={form.ngoOrganizationId} onChange={e => setForm({ ...form, ngoOrganizationId: e.target.value })}>
                {orgs.map(o => <option key={o.id} value={o.id}>{o.name} · {o.verificationStatus}</option>)}
              </select>
              <select required className="field" value={form.donationId} onChange={e => setForm({ ...form, donationId: e.target.value })}>
                <option value="">Choose donation</option>
                {donations.map(d => <option key={d.id} value={d.id}>{d.title} ({d.availableQuantity} {d.unit})</option>)}
              </select>
              <input required className="field" type="number" min="0.01" step="0.01" placeholder="Quantity" value={form.requestedQuantity} onChange={e => setForm({ ...form, requestedQuantity: e.target.value })} />
              <button className="btn btn-primary">Submit request</button>
            </div>}
        </form>
      )}

      <div className="panel table-wrap">
        <table>
          <thead><tr><th>Donation</th><th>NGO</th><th>Quantity</th><th>Requested</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {items.map(r => (
              <tr key={r.id}>
                <td>{r.donation?.title}</td>
                <td>{r.ngoOrganization?.name}</td>
                <td>{r.requestedQuantity} {r.donation?.unit}</td>
                <td>{moneyDate(r.createdAt as any)}</td>
                <td><span className="tag">{r.status}</span></td>
                <td>
                  {(user.role === 'DONOR' || user.role === 'ADMIN') && r.status === 'PENDING' ?
                    <div className="flex gap-2">
                      <button className="text-xs text-leaf font-bold" onClick={() => decide(r.id, 'APPROVED')}>Approve</button>
                      <button className="text-xs text-red-600" onClick={() => decide(r.id, 'REJECTED')}>Reject</button>
                    </div> : r.collection?.status || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <div className="p-10 text-center text-sm text-slate-400">No requests yet.</div>}
      </div>
    </>
  );
}

function Organizations({ user }: { user: SessionUser }) {
  const [items, setItems] = useState<Org[]>([]);
  const [form, setForm] = useState({ name: '', type: user.role === 'DONOR' ? 'DONOR' : 'NGO', address: '', city: '', phone: '', email: '' });
  const [error, setError] = useState('');

  const load = () => api<Org[]>(user.role === 'ADMIN' ? '/organizations' : '/organizations/mine').then(setItems).catch(e => setError(e.message));

  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api('/organizations', { method: 'POST', body: JSON.stringify(form) });
      setForm({ ...form, name: '', address: '', city: '', phone: '', email: '' });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const verify = async (id: string, status: string) => {
    try {
      await api(`/organizations/${id}/verify`, { method: 'PATCH', body: JSON.stringify({ status }) });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <PageTitle eyebrow="Partner network" title="Organizations" sub="Manage donor and NGO organization profiles." />
      {error && <div className="text-red-700 bg-red-50 p-3 rounded-lg text-sm mb-4">{error}</div>}

      {user.role !== 'ADMIN' && (
        <form onSubmit={submit} className="panel p-5 mb-5">
          <h3 className="font-bold mb-3">Register an organization</h3>
          <div className="grid md:grid-cols-3 gap-3">
            <input required className="field" placeholder="Organization name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <select className="field" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              <option value="NGO">NGO</option>
              <option value="FOOD_BANK">Food bank</option>
              <option value="DONOR">Food donor</option>
            </select>
            <input required className="field" placeholder="Street address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
            <input required className="field" placeholder="City" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
            <input className="field" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <input className="field" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <button className="btn btn-primary mt-3">Submit organization</button>
        </form>
      )}

      <div className="panel table-wrap">
        <table>
          <thead><tr><th>Organization</th><th>Type</th><th>Location</th><th>Verification</th>{user.role === 'ADMIN' && <th>Action</th>}</tr></thead>
          <tbody>
            {items.map(o => (
              <tr key={o.id}>
                <td className="font-semibold">{o.name}</td>
                <td>{o.type}</td>
                <td>{o.city}, Anambra</td>
                <td><span className="tag">{o.verificationStatus}</span></td>
                {user.role === 'ADMIN' && <td>{o.verificationStatus === 'PENDING' && <div className="flex gap-2"><button className="text-xs text-leaf font-bold" onClick={() => verify(o.id, 'VERIFIED')}>Verify</button><button className="text-xs text-red-600" onClick={() => verify(o.id, 'REJECTED')}>Reject</button></div>}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <div className="p-10 text-center text-sm text-slate-400">No organizations found.</div>}
      </div>
    </>
  );
}

function Collections({ user }: { user: SessionUser }) {
  const [items, setItems] = useState<any[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');
  const canAssign = user.role === 'ADMIN' || user.role === 'DONOR';

  const load = async () => {
    try {
      setError('');
      setItems(await api<any[]>('/collections'));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    load();
    if (canAssign) {
      api<any[]>('/collections/volunteers')
        .then(setVolunteers)
        .catch(e => setError((e as Error).message));
    }
  }, []);

  const update = async (id: string, status: string) => {
    setBusyId(id); setError(''); setNotice('');
    try {
      await api(`/collections/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setNotice(`Collection status updated to ${status.replaceAll('_', ' ')}.`);
      await load();
    } catch (e) { setError((e as Error).message); }
    finally { setBusyId(''); }
  };

  const assignVolunteer = async (collectionId: string) => {
    const volunteerId = selected[collectionId];
    if (!volunteerId) { setError('Select a volunteer before assigning this collection.'); return; }
    setBusyId(collectionId); setError(''); setNotice('');
    try {
      await api(`/collections/${collectionId}/assign`, {
        method: 'POST', body: JSON.stringify({ volunteerId }),
      });
      setNotice('Volunteer assigned successfully. The collection is now marked ASSIGNED.');
      await load();
    } catch (e) { setError((e as Error).message); }
    finally { setBusyId(''); }
  };

  return (
    <>
      <PageTitle eyebrow="Logistics" title="Collections" sub="Track approved donation collections and volunteer activity." />
      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm">{error}</div>}
      {notice && <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4 text-sm">{notice}</div>}
      <div className="grid gap-4">
        {items.map(c => (
          <div className="panel p-5" key={c.id}>
            <div className="flex flex-col md:flex-row md:justify-between gap-3">
              <div>
                <h3 className="font-bold">{c.request?.donation?.title || 'Food collection'}</h3>
                <p className="text-sm text-slate-500 mt-1">{c.request?.ngoOrganization?.name || 'Receiving organization'} · {c.request?.donation?.pickupAddress || 'Pickup location not provided'}</p>
                <p className="text-xs text-slate-400 mt-2">Requested quantity: {c.request?.requestedQuantity} {c.request?.donation?.unit}</p>
                {c.assignments?.length > 0 && <p className="text-xs text-slate-500 mt-2">Assigned volunteer: {c.assignments.map((a: any) => a.volunteer?.fullName).filter(Boolean).join(', ')}</p>}
              </div>
              <span className="tag h-fit">{String(c.status).replaceAll('_', ' ')}</span>
            </div>

            {canAssign && ['SCHEDULED', 'ASSIGNED'].includes(c.status) && (
              <div className="flex flex-col sm:flex-row gap-2 mt-4">
                <select className="field sm:max-w-xs" value={selected[c.id] || ''} onChange={e => setSelected(prev => ({ ...prev, [c.id]: e.target.value }))}>
                  <option value="">Choose a volunteer</option>
                  {volunteers.map(v => <option key={v.id} value={v.id}>{v.fullName}{v.phone ? ` · ${v.phone}` : ''}</option>)}
                </select>
                <button className="btn btn-primary text-sm" disabled={busyId === c.id || !volunteers.length} onClick={() => assignVolunteer(c.id)}>
                  {busyId === c.id ? 'Please wait…' : 'Assign volunteer'}
                </button>
                {c.status === 'SCHEDULED' && <button className="btn btn-muted text-sm" disabled={busyId === c.id} onClick={() => update(c.id, 'CANCELLED')}>Cancel collection</button>}
              </div>
            )}
            {canAssign && !volunteers.length && ['SCHEDULED', 'ASSIGNED'].includes(c.status) && <p className="text-xs text-amber-700 mt-2">No active volunteer accounts are registered yet. Register a volunteer account first.</p>}

            <div className="flex gap-2 flex-wrap mt-4">
              {user.role === 'VOLUNTEER' && c.status === 'ASSIGNED' && <button className="btn btn-primary text-sm" disabled={busyId === c.id} onClick={() => update(c.id, 'PICKED_UP')}>{busyId === c.id ? 'Updating…' : 'Mark picked up'}</button>}
              {c.status === 'ASSIGNED' && user.role === 'ADMIN' && <button className="btn btn-primary text-sm" disabled={busyId === c.id} onClick={() => update(c.id, 'PICKED_UP')}>Mark picked up</button>}
              {c.status === 'ASSIGNED' && user.role === 'DONOR' && <span className="text-xs text-slate-400 self-center">Waiting for the assigned volunteer to pick up the donation.</span>}
              {c.status === 'PICKED_UP' && (user.role === 'VOLUNTEER' || canAssign) && <button className="btn btn-primary text-sm" disabled={busyId === c.id} onClick={() => update(c.id, 'DELIVERED')}>Mark delivered</button>}
              {c.status === 'DELIVERED' && canAssign && <button className="btn btn-primary text-sm" disabled={busyId === c.id} onClick={() => update(c.id, 'COMPLETED')}>Complete collection</button>}
              {['COMPLETED', 'CANCELLED'].includes(c.status) && <span className="text-xs text-slate-400 self-center">{c.status === 'COMPLETED' ? 'This collection is complete.' : 'This collection was cancelled.'}</span>}
            </div>
          </div>
        ))}
        {!items.length && <div className="panel p-10 text-center text-sm text-slate-400">No collections to display.</div>}
      </div>
    </>
  );
}

function Impact({ user }: { user: SessionUser }) {
  const [s, setS] = useState<any>(null);
  const [pending, setPending] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');
  const [beneficiaryEstimates, setBeneficiaryEstimates] = useState<Record<string, string>>({});

  const loadSummary = async () => {
    const summary = await api<any>('/impact/summary');
    setS(summary);
  };

  const loadPending = async () => {
    if (user.role !== 'ADMIN') return;
    const records = await api<any[]>('/impact/pending');
    setPending(Array.isArray(records) ? records : []);
  };

  const load = async () => {
    setError('');
    try {
      await loadSummary();
    } catch (e) {
      setError(`Could not load impact summary: ${(e as Error).message}`);
    }

    if (user.role === 'ADMIN') {
      try {
        await loadPending();
      } catch (e) {
        setError(prev => prev
          ? `${prev} Pending records could not be loaded: ${(e as Error).message}`
          : `Pending records could not be loaded: ${(e as Error).message}`);
      }
    }
  };

  useEffect(() => {
    load();
  }, [user.role]);

  const verifyImpact = async (id: string, estimateText: string) => {
    const estimatedBeneficiaries = Number(estimateText);

    if (!Number.isInteger(estimatedBeneficiaries) || estimatedBeneficiaries < 0) {
      setError('Estimated beneficiaries must be a whole number of zero or more.');
      return;
    }

    setBusyId(id);
    setError('');
    setNotice('');
    try {
      await api(`/impact/${id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ estimatedBeneficiaries }),
      });
      setNotice('Impact record verified successfully.');
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId('');
    }
  };

  const getDonationTitle = (record: any) =>
    record.collection?.request?.donation?.title ||
    record.collection?.request?.donationTitle ||
    record.donation?.title ||
    'Completed food collection';

  const getNgoName = (record: any) =>
    record.collection?.request?.ngoOrganization?.name ||
    record.collection?.request?.ngo?.name ||
    record.ngoOrganization?.name ||
    'Receiving organization';

  return (
    <>
      <PageTitle eyebrow="Measuring progress" title="Impact reports" sub="A snapshot of food rescue and redistribution activity." />

      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-4">{error}</div>}
      {notice && <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm mb-4">{notice}</div>}

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <Stat label="Verified food redistributed" value={s?.verifiedQuantityRedistributed ?? 0} icon={Wheat} detail="Recorded quantity across verified impact records" />
        <Stat label="Completed collections" value={s?.completedCollections ?? 0} icon={Truck} detail="Successfully completed collections" />
        <Stat label="Estimated beneficiaries" value={s?.verifiedEstimatedBeneficiaries ?? 0} icon={Users} detail="From verified impact records" />
        <Stat label="Verified organizations" value={s?.verifiedOrganizations ?? 0} icon={ShieldCheck} detail="Approved partners" />
        <Stat label="Fulfilled requests" value={s?.fulfilledRequests ?? 0} icon={CheckCircle2} detail="Successfully fulfilled requests" />
        <Stat label="Donation listings" value={s?.donationListings ?? 0} icon={Boxes} detail="Total published listings" />
      </div>

      {user.role === 'ADMIN' && (
        <section className="panel p-5 mt-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="font-bold text-lg">Pending impact verification</h2>
              <p className="text-sm text-slate-500 mt-1">Review completed collections before their quantities count toward verified impact.</p>
            </div>
            <span className="tag">{pending.length} pending</span>
          </div>

          {pending.length > 0 ? (
            <div className="grid gap-3">
              {pending.map(record => (
                <div key={record.id} className="border border-slate-200 rounded-xl p-4">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{getDonationTitle(record)}</h3>
                      <p className="text-sm text-slate-500 mt-1">{getNgoName(record)}</p>
                      <p className="text-sm mt-2">
                        Quantity to verify: <b>{record.quantityRedistributed ?? record.collection?.request?.requestedQuantity ?? '—'} {record.unit ?? record.collection?.request?.donation?.unit ?? ''}</b>
                      </p>
                      <div className="mt-3 max-w-xs">
                        <label htmlFor={`beneficiaries-${record.id}`} className="block text-xs font-semibold text-slate-600 mb-1">
                          Estimated beneficiaries
                        </label>
                        <input
                          id={`beneficiaries-${record.id}`}
                          type="number"
                          min="0"
                          step="1"
                          inputMode="numeric"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          value={beneficiaryEstimates[record.id] ?? String(record.estimatedBeneficiaries ?? 0)}
                          onChange={e => setBeneficiaryEstimates(prev => ({ ...prev, [record.id]: e.target.value }))}
                        />
                        <p className="text-xs text-slate-400 mt-1">Enter a whole number. Use 0 if the figure is not yet known.</p>
                      </div>
                      {record.measurementNote && <p className="text-xs text-slate-500 mt-2">{record.measurementNote}</p>}
                    </div>
                    <button
                      className="btn btn-primary text-sm"
                      disabled={busyId === record.id}
                      onClick={() => verifyImpact(
                        record.id,
                        beneficiaryEstimates[record.id] ?? String(record.estimatedBeneficiaries ?? 0)
                      )}
                    >
                      {busyId === record.id ? 'Verifying…' : 'Verify impact'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-sm text-slate-400">
              No pending impact records were returned by the server.
            </div>
          )}
        </section>
      )}

      <p className="text-xs text-slate-400 mt-5">{s?.note || 'Impact totals include verified impact records only.'}</p>
    </>
  );
}

export default App;
