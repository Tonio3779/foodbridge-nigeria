import React, { useEffect, useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { api, type SessionUser } from '../lib/api';
import PageTitle from '../components/common/PageTitle';
import SmartRescueRecommendations from './SmartRescueRecommendations';

type Donation = { id: string; title: string; description: string; category: string; quantity: string; availableQuantity: string; unit: string; city: string; pickupAddress: string; collectionDeadline: string; status: string; donorOrganization?: { name: string } };
type Org = { id: string; name: string; type: string; city: string; verificationStatus: string };

const moneyDate = (v: string) => new Date(v).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });

export default function Donations({ user }: { user: SessionUser }) {
  const [items, setItems] = useState<Donation[]>([]);
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [recommendationDonationId, setRecommendationDonationId] = useState('');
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
      if (recommendationDonationId === id) setRecommendationDonationId('');
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const canViewRecommendations = user.role === 'DONOR' || user.role === 'ADMIN';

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
          <thead><tr><th>Food donation</th><th>Donor</th><th>Location</th><th>Available</th><th>Deadline</th><th>Status</th>{user.role === 'DONOR' && <th>Action</th>}{canViewRecommendations && <th>Smart Rescue</th>}</tr></thead>
          <tbody>
            {items.map(d => {
              const activeDonation = d.status === 'AVAILABLE' || d.status === 'PARTIALLY_RESERVED';
              return (
                <tr key={d.id}>
                  <td><b>{d.title}</b><div className="text-xs text-slate-400">{d.category.replaceAll('_', ' ')}</div></td>
                  <td>{d.donorOrganization?.name || '—'}</td>
                  <td>{d.city}</td>
                  <td>{d.availableQuantity} {d.unit}</td>
                  <td>{moneyDate(d.collectionDeadline)}</td>
                  <td><span className="tag">{d.status}</span></td>
                  {user.role === 'DONOR' && <td><button className="text-xs text-red-600" onClick={() => withdraw(d.id)}>Withdraw</button></td>}
                  {canViewRecommendations && (
                    <td>
                      <button
                        type="button"
                        disabled={!activeDonation}
                        className="text-xs font-semibold text-leaf hover:underline disabled:text-slate-300 disabled:no-underline"
                        onClick={() => setRecommendationDonationId(recommendationDonationId === d.id ? '' : d.id)}
                        title={activeDonation ? 'View suitable verified organizations' : 'Recommendations are available for active donations only'}
                      >
                        <span className="inline-flex items-center gap-1">
                          <Sparkles size={14} />
                          {recommendationDonationId === d.id ? 'Hide' : 'Find matches'}
                        </span>
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {!items.length && <div className="p-10 text-center text-sm text-slate-400">No donations found.</div>}
      </div>

      {recommendationDonationId && (
        <SmartRescueRecommendations
          donationId={recommendationDonationId}
          onClose={() => setRecommendationDonationId('')}
        />
      )}
    </>
  );
}
