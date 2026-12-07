
import React, { useEffect, useState } from 'react';
import { api, type SessionUser } from '../lib/api';
import PageTitle from '../components/common/PageTitle';

type Donation = {
  id: string;
  title: string;
  description: string;
  category: string;
  quantity: string;
  availableQuantity: string;
  unit: string;
  city: string;
  pickupAddress: string;
  collectionDeadline: string;
  status: string;
  donorOrganization?: { name: string };
};

type Org = {
  id: string;
  name: string;
  type: string;
  city: string;
  verificationStatus: string;
};

type Request = {
  id: string;
  status: string;
  requestedQuantity: string;
  createdAt: string;
  donation: Donation;
  ngoOrganization: Org;
  collection?: { id: string; status: string };
};

const moneyDate = (v: string) =>
  new Date(v).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export default function Requests({ user }: { user: SessionUser }) {
  const [items, setItems] = useState<Request[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    donationId: '',
    ngoOrganizationId: '',
    requestedQuantity: '',
    message: '',
  });

  const load = () =>
    api<Request[]>('/donation-requests/mine')
      .then(setItems)
      .catch(e => setError(e.message));

  useEffect(() => {
    load();

    if (user.role === 'NGO') {
      api<Donation[]>('/donations').then(setDonations);

      api<Org[]>('/organizations/mine').then(o => {
        setOrgs(o);
        if (o[0]) {
          setForm(f => ({
            ...f,
            ngoOrganizationId: o[0].id,
          }));
        }
      });
    }
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await api('/donation-requests', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          requestedQuantity: Number(form.requestedQuantity),
        }),
      });

      setForm(f => ({
        ...f,
        requestedQuantity: '',
        message: '',
      }));

      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const decide = async (id: string, status: string) => {
    try {
      await api(`/donation-requests/${id}/decision`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });

      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="Donation coordination"
        title="Donation requests"
        sub="Review requests and coordinate food allocation."
      />

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      {user.role === 'NGO' && (
        <form onSubmit={submit} className="panel p-5 mb-5">
          <h3 className="font-bold mb-3">Request a donation</h3>

          {!orgs.length ? (
            <p className="text-sm text-amber-700">
              Register and get your NGO verified before requesting food.
            </p>
          ) : (
            <div className="grid md:grid-cols-4 gap-3">
              <select
                required
                className="field"
                value={form.ngoOrganizationId}
                onChange={e =>
                  setForm({
                    ...form,
                    ngoOrganizationId: e.target.value,
                  })
                }
              >
                {orgs.map(o => (
                  <option key={o.id} value={o.id}>
                    {o.name} · {o.verificationStatus}
                  </option>
                ))}
              </select>

              <select
                required
                className="field"
                value={form.donationId}
                onChange={e =>
                  setForm({
                    ...form,
                    donationId: e.target.value,
                  })
                }
              >
                <option value="">Choose donation</option>
                {donations.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.title} ({d.availableQuantity} {d.unit})
                  </option>
                ))}
              </select>

              <input
                required
                className="field"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Quantity"
                value={form.requestedQuantity}
                onChange={e =>
                  setForm({
                    ...form,
                    requestedQuantity: e.target.value,
                  })
                }
              />

              <button className="btn btn-primary">
                Submit request
              </button>
            </div>
          )}
        </form>
      )}

      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Donation</th>
              <th>NGO</th>
              <th>Quantity</th>
              <th>Requested</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {items.map(r => (
              <tr key={r.id}>
                <td>{r.donation?.title}</td>
                <td>{r.ngoOrganization?.name}</td>
                <td>
                  {r.requestedQuantity} {r.donation?.unit}
                </td>
                <td>{moneyDate(r.createdAt)}</td>
                <td>
                  <span className="tag">{r.status}</span>
                </td>

                <td>
                  {(user.role === 'DONOR' || user.role === 'ADMIN') &&
                  r.status === 'PENDING' ? (
                    <div className="flex gap-2">
                      <button
                        className="text-xs text-leaf font-bold"
                        onClick={() => decide(r.id, 'APPROVED')}
                      >
                        Approve
                      </button>

                      <button
                        className="text-xs text-red-600"
                        onClick={() => decide(r.id, 'REJECTED')}
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    r.collection?.status || '—'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!items.length && (
          <div className="p-10 text-center text-sm text-slate-400">
            No requests yet.
          </div>
        )}
      </div>
    </>
  );
}
