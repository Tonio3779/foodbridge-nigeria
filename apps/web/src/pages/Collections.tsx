import React, { useEffect, useState } from 'react';
import { api, type SessionUser } from '../lib/api';
import PageTitle from '../components/common/PageTitle';

export default function Collections({ user }: { user: SessionUser }) {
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

  const resetAccidentalPickup = async (id: string) => {
    const confirmed = window.confirm('Reset this collection to ASSIGNED? The volunteer assignment and approved request will be kept.');
    if (!confirmed) return;

    setBusyId(id); setError(''); setNotice('');
    try {
      await api(`/collections/${id}/reset-pickup`, { method: 'PATCH' });
      setNotice('Collection reset to ASSIGNED. The volunteer assignment has been preserved.');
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
              {c.status === 'PICKED_UP' && user.role === 'ADMIN' && <button className="btn btn-muted text-sm" disabled={busyId === c.id} onClick={() => resetAccidentalPickup(c.id)}>{busyId === c.id ? 'Please wait…' : 'Reset to assigned'}</button>}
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
