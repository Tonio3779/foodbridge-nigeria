import React, { useEffect, useState } from 'react';
import { api, type SessionUser } from '../lib/api';
import PageTitle from '../components/common/PageTitle';

type Org = {
  id: string;
  name: string;
  type: string;
  address?: string;
  city: string;
  state?: string;
  phone?: string;
  email?: string;
  verificationStatus: string;
  preferredCategories?: string[];
  maxCollectionQuantity?: number | string | null;
  capacityUnit?: string | null;
};

type OrganizationForm = {
  name: string;
  type: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  preferredCategories: string[];
  maxCollectionQuantity: string;
  capacityUnit: string;
};

const FOOD_CATEGORIES = [
  'GRAINS',
  'PRODUCE',
  'DAIRY',
  'BAKERY',
  'CANNED_MEALS',
  'COOKED_MEALS',
  'PROTEIN',
  'OTHER',
];

const emptyForm = (role: SessionUser['role']): OrganizationForm => ({
  name: '',
  type: role === 'DONOR' ? 'DONOR' : 'NGO',
  address: '',
  city: '',
  state: 'Anambra',
  phone: '',
  email: '',
  preferredCategories: [],
  maxCollectionQuantity: '',
  capacityUnit: '',
});

function isReceivingOrganization(type: string) {
  return type === 'NGO' || type === 'FOOD_BANK';
}

function OrganizationProfileEditor({
  organization,
  onSaved,
}: {
  organization: Org;
  onSaved: () => void;
}) {
  const [categories, setCategories] = useState<string[]>(
    organization.preferredCategories ?? [],
  );
  const [quantity, setQuantity] = useState(
    organization.maxCollectionQuantity == null
      ? ''
      : String(organization.maxCollectionQuantity),
  );
  const [unit, setUnit] = useState(organization.capacityUnit ?? '');
  const [city, setCity] = useState(organization.city ?? '');
  const [state, setState] = useState(organization.state ?? 'Anambra');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setCategories(organization.preferredCategories ?? []);
    setQuantity(
      organization.maxCollectionQuantity == null
        ? ''
        : String(organization.maxCollectionQuantity),
    );
    setUnit(organization.capacityUnit ?? '');
    setCity(organization.city ?? '');
    setState(organization.state ?? 'Anambra');
  }, [organization]);

  const toggleCategory = (category: string) => {
    setCategories(current =>
      current.includes(category)
        ? current.filter(item => item !== category)
        : [...current, category],
    );
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if ((quantity.trim() && !unit.trim()) || (!quantity.trim() && unit.trim())) {
      setError('Enter both the maximum quantity and its unit, or leave both blank.');
      return;
    }

    if (quantity.trim() && Number(quantity) <= 0) {
      setError('Maximum collection quantity must be greater than zero.');
      return;
    }

    setBusy(true);
    try {
      await api(`/organizations/${organization.id}/profile`, {
        method: 'PATCH',
        body: JSON.stringify({
          preferredCategories: categories,
          maxCollectionQuantity: quantity.trim() ? Number(quantity) : null,
          capacityUnit: unit.trim() || null,
          city: city.trim(),
          state: state.trim(),
        }),
      });
      setNotice('Organization matching profile updated.');
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="panel p-5">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-4">
        <div>
          <h3 className="font-bold">Smart Rescue matching profile</h3>
          <p className="text-xs text-slate-500 mt-1">
            Tell donors what food you accept and how much you can collect.
          </p>
        </div>
        <span className="tag">{organization.verificationStatus}</span>
      </div>

      <div className="mb-5">
        <label className="block text-sm font-semibold mb-2">Food categories accepted</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {FOOD_CATEGORIES.map(category => (
            <label key={category} className="flex items-center gap-2 text-xs bg-slate-50 rounded-lg p-2">
              <input
                type="checkbox"
                checked={categories.includes(category)}
                onChange={() => toggleCategory(category)}
              />
              <span>{category.replaceAll('_', ' ')}</span>
            </label>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-2">
          Leave all unchecked if your organization has no category restrictions.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <label className="text-xs text-slate-500">
          Maximum collection quantity
          <input
            className="field mt-1"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="e.g. 100"
            value={quantity}
            onChange={event => setQuantity(event.target.value)}
          />
        </label>
        <label className="text-xs text-slate-500">
          Capacity unit
          <input
            className="field mt-1"
            placeholder="e.g. kg, bags, crates"
            maxLength={30}
            value={unit}
            onChange={event => setUnit(event.target.value)}
          />
        </label>
        <label className="text-xs text-slate-500">
          City
          <input className="field mt-1" required value={city} onChange={event => setCity(event.target.value)} />
        </label>
        <label className="text-xs text-slate-500">
          State
          <input className="field mt-1" required value={state} onChange={event => setState(event.target.value)} />
        </label>
      </div>

      {error && <div className="text-red-700 bg-red-50 p-3 rounded-lg text-sm mt-4">{error}</div>}
      {notice && <div className="text-green-800 bg-green-50 p-3 rounded-lg text-sm mt-4">{notice}</div>}

      <button disabled={busy} className="btn btn-primary mt-4 disabled:opacity-60">
        {busy ? 'Saving profile…' : 'Save matching profile'}
      </button>
    </form>
  );
}

export default function Organizations({ user }: { user: SessionUser }) {
  const [items, setItems] = useState<Org[]>([]);
  const [form, setForm] = useState<OrganizationForm>(() => emptyForm(user.role));
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () =>
    api<Org[]>(user.role === 'ADMIN' ? '/organizations' : '/organizations/mine')
      .then(setItems)
      .catch(err => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const isNgo = isReceivingOrganization(form.type);
    if (isNgo && ((form.maxCollectionQuantity.trim() && !form.capacityUnit.trim()) || (!form.maxCollectionQuantity.trim() && form.capacityUnit.trim()))) {
      setError('Enter both the maximum collection quantity and its unit, or leave both blank.');
      return;
    }

    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        name: form.name,
        type: form.type,
        address: form.address,
        city: form.city,
        state: form.state,
        phone: form.phone || undefined,
        email: form.email || undefined,
      };

      if (isNgo) {
        payload.preferredCategories = form.preferredCategories;
        payload.maxCollectionQuantity = form.maxCollectionQuantity.trim()
          ? Number(form.maxCollectionQuantity)
          : undefined;
        payload.capacityUnit = form.capacityUnit.trim() || undefined;
      }

      await api('/organizations', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setForm(emptyForm(user.role));
      setNotice('Organization submitted successfully.');
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const verify = async (id: string, status: string) => {
    setError('');
    setNotice('');
    try {
      await api(`/organizations/${id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setNotice(`Organization ${status.toLowerCase()}.`);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="Partner network"
        title="Organizations"
        sub="Manage donor and NGO organization profiles."
      />

      {error && <div className="text-red-700 bg-red-50 p-3 rounded-lg text-sm mb-4">{error}</div>}
      {notice && <div className="text-green-800 bg-green-50 p-3 rounded-lg text-sm mb-4">{notice}</div>}

      {user.role !== 'ADMIN' && (
        <form onSubmit={submit} className="panel p-5 mb-5">
          <h3 className="font-bold mb-3">Register an organization</h3>
          <div className="grid md:grid-cols-3 gap-3">
            <input required className="field" placeholder="Organization name" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
            <select className="field" value={form.type} onChange={event => setForm({ ...form, type: event.target.value })}>
              {user.role === 'DONOR' ? <option value="DONOR">Food donor</option> : <><option value="NGO">NGO</option><option value="FOOD_BANK">Food bank</option></>}
            </select>
            <input required className="field" placeholder="Street address" value={form.address} onChange={event => setForm({ ...form, address: event.target.value })} />
            <input required className="field" placeholder="City" value={form.city} onChange={event => setForm({ ...form, city: event.target.value })} />
            <input required className="field" placeholder="State" value={form.state} onChange={event => setForm({ ...form, state: event.target.value })} />
            <input className="field" placeholder="Phone" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} />
            <input className="field" type="email" placeholder="Email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} />
          </div>

          {isReceivingOrganization(form.type) && (
            <div className="border-t mt-5 pt-4">
              <h4 className="font-semibold text-sm mb-2">Smart Rescue preferences</h4>
              <p className="text-xs text-slate-500 mb-3">These details help donors identify suitable receiving organizations.</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                {FOOD_CATEGORIES.map(category => (
                  <label key={category} className="flex items-center gap-2 text-xs bg-slate-50 rounded-lg p-2">
                    <input
                      type="checkbox"
                      checked={form.preferredCategories.includes(category)}
                      onChange={() => setForm(current => ({
                        ...current,
                        preferredCategories: current.preferredCategories.includes(category)
                          ? current.preferredCategories.filter(item => item !== category)
                          : [...current.preferredCategories, category],
                      }))}
                    />
                    <span>{category.replaceAll('_', ' ')}</span>
                  </label>
                ))}
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <input className="field" type="number" min="0.01" step="0.01" placeholder="Maximum collection quantity (e.g. 100)" value={form.maxCollectionQuantity} onChange={event => setForm({ ...form, maxCollectionQuantity: event.target.value })} />
                <input className="field" maxLength={30} placeholder="Capacity unit (e.g. kg, bags, crates)" value={form.capacityUnit} onChange={event => setForm({ ...form, capacityUnit: event.target.value })} />
              </div>
            </div>
          )}

          <button disabled={busy} className="btn btn-primary mt-4 disabled:opacity-60">
            {busy ? 'Submitting…' : 'Submit organization'}
          </button>
        </form>
      )}

      {user.role === 'NGO' && items.some(item => isReceivingOrganization(item.type)) && (
        <div className="mb-5">
          <div className="mb-3">
            <h2 className="font-bold text-lg">Update matching preferences</h2>
            <p className="text-sm text-slate-500">Keep your organization's acceptance categories, collection capacity and location current.</p>
          </div>
          <div className="grid gap-4">
            {items.filter(item => isReceivingOrganization(item.type)).map(organization => (
              <OrganizationProfileEditor key={organization.id} organization={organization} onSaved={load} />
            ))}
          </div>
        </div>
      )}

      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Organization</th>
              <th>Type</th>
              <th>Location</th>
              <th>Verification</th>
              {user.role === 'ADMIN' && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {items.map(organization => (
              <tr key={organization.id}>
                <td className="font-semibold">{organization.name}</td>
                <td>{organization.type.replaceAll('_', ' ')}</td>
                <td>{organization.city}, {organization.state || 'Anambra'}</td>
                <td><span className="tag">{organization.verificationStatus}</span></td>
                {user.role === 'ADMIN' && (
                  <td>
                    {organization.verificationStatus === 'PENDING' && (
                      <div className="flex gap-2">
                        <button className="text-xs text-leaf font-bold" onClick={() => verify(organization.id, 'VERIFIED')}>Verify</button>
                        <button className="text-xs text-red-600" onClick={() => verify(organization.id, 'REJECTED')}>Reject</button>
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <div className="p-10 text-center text-sm text-slate-400">No organizations found.</div>}
      </div>
    </>
  );
}
