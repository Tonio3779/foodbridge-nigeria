import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HandHeart, Package, ShieldCheck, Truck } from 'lucide-react';
import { api, type SessionUser } from '../lib/api';
import PageTitle from '../components/common/PageTitle';
import Stat from '../components/common/Stat';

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

export default Dashboard;
