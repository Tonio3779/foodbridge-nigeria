import React, { useEffect, useState } from 'react';
import { Boxes, CheckCircle2, ShieldCheck, Truck, Users, Wheat } from 'lucide-react';
import { api, type SessionUser } from '../lib/api';
import PageTitle from '../components/common/PageTitle';
import Stat from '../components/common/Stat';

export default function Impact({ user }: { user: SessionUser }) {
  const [s, setS] = useState<any>(null);
  const [pending, setPending] = useState<any[]>([]);
  const [verified, setVerified] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');
  const [beneficiaryEstimates, setBeneficiaryEstimates] = useState<Record<string, string>>({});
  const [verifiedBeneficiaryEdits, setVerifiedBeneficiaryEdits] = useState<Record<string, string>>({});

  const load = async () => {
    setError('');
    try {
      setS(await api<any>('/impact/summary'));
    } catch (e) {
      setError(`Could not load impact summary: ${(e as Error).message}`);
    }
    if (user.role === 'ADMIN') {
      try {
        const [pendingRecords, verifiedRecords] = await Promise.all([
          api<any[]>('/impact/pending'),
          api<any[]>('/impact/verified'),
        ]);
        setPending(Array.isArray(pendingRecords) ? pendingRecords : []);
        setVerified(Array.isArray(verifiedRecords) ? verifiedRecords : []);
      } catch (e) {
        setError(prev => prev
          ? `${prev} Impact records could not be loaded: ${(e as Error).message}`
          : `Impact records could not be loaded: ${(e as Error).message}`);
      }
    }
  };

  useEffect(() => { load(); }, [user.role]);

  const verifyImpact = async (id: string, estimateText: string) => {
    const estimatedBeneficiaries = Number(estimateText);
    if (!Number.isInteger(estimatedBeneficiaries) || estimatedBeneficiaries < 0) {
      setError('Estimated beneficiaries must be a whole number of zero or more.');
      return;
    }
    setBusyId(id); setError(''); setNotice('');
    try {
      await api(`/impact/${id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ estimatedBeneficiaries }),
      });
      setNotice('Impact record verified successfully.');
      await load();
    } catch (e) { setError((e as Error).message); }
    finally { setBusyId(''); }
  };

  const updateVerifiedBeneficiaries = async (id: string) => {
    const estimatedBeneficiaries = Number(verifiedBeneficiaryEdits[id] ?? '0');
    if (!Number.isInteger(estimatedBeneficiaries) || estimatedBeneficiaries < 0) {
      setError('Estimated beneficiaries must be a whole number of zero or more.');
      return;
    }
    setBusyId(id); setError(''); setNotice('');
    try {
      await api(`/impact/${id}/beneficiaries`, {
        method: 'PATCH',
        body: JSON.stringify({ estimatedBeneficiaries }),
      });
      setNotice('Beneficiary estimate updated successfully.');
      await load();
    } catch (e) { setError((e as Error).message); }
    finally { setBusyId(''); }
  };

  const getDonationTitle = (record: any) =>
    record.collection?.request?.donation?.title || record.collection?.request?.donationTitle ||
    record.donation?.title || 'Completed food collection';
  const getNgoName = (record: any) =>
    record.collection?.request?.ngoOrganization?.name || record.collection?.request?.ngo?.name ||
    record.ngoOrganization?.name || 'Receiving organization';
  const getQuantity = (record: any) =>
    record.quantityRedistributed ?? record.collection?.request?.requestedQuantity ?? '—';
  const getUnit = (record: any) => record.unit ?? record.collection?.request?.donation?.unit ?? '';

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
        <>
          <section className="panel p-5 mt-7">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <div>
                <h2 className="font-bold text-lg">Pending impact verification</h2>
                <p className="text-sm text-slate-500 mt-1">Review completed collections before their quantities count toward verified impact.</p>
              </div>
              <span className="tag">{pending.length} pending</span>
            </div>
            {pending.length ? <div className="grid gap-3">
              {pending.map(record => (
                <div key={record.id} className="border border-slate-200 rounded-xl p-4">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{getDonationTitle(record)}</h3>
                      <p className="text-sm text-slate-500 mt-1">{getNgoName(record)}</p>
                      <p className="text-sm mt-2">Quantity to verify: <b>{getQuantity(record)} {getUnit(record)}</b></p>
                      <div className="mt-3 max-w-xs">
                        <label htmlFor={`beneficiaries-${record.id}`} className="block text-xs font-semibold text-slate-600 mb-1">Estimated beneficiaries</label>
                        <input id={`beneficiaries-${record.id}`} type="number" min="0" step="1" inputMode="numeric"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          value={beneficiaryEstimates[record.id] ?? String(record.estimatedBeneficiaries ?? 0)}
                          onChange={e => setBeneficiaryEstimates(prev => ({ ...prev, [record.id]: e.target.value }))} />
                        <p className="text-xs text-slate-400 mt-1">Enter a whole number. Use 0 if the figure is not yet known.</p>
                      </div>
                      {record.measurementNote && <p className="text-xs text-slate-500 mt-2">{record.measurementNote}</p>}
                    </div>
                    <button className="btn btn-primary text-sm" disabled={busyId === record.id}
                      onClick={() => verifyImpact(record.id, beneficiaryEstimates[record.id] ?? String(record.estimatedBeneficiaries ?? 0))}>
                      {busyId === record.id ? 'Verifying…' : 'Verify impact'}
                    </button>
                  </div>
                </div>
              ))}
            </div> : <div className="py-8 text-center text-sm text-slate-400">No pending impact records were returned by the server.</div>}
          </section>

          <section className="panel p-5 mt-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <div>
                <h2 className="font-bold text-lg">Verified impact records</h2>
                <p className="text-sm text-slate-500 mt-1">Update beneficiary estimates later when reliable figures become available. Changes update the impact summary.</p>
              </div>
              <span className="tag">{verified.length} verified</span>
            </div>
            {verified.length ? <div className="grid gap-3">
              {verified.map(record => (
                <div key={record.id} className="border border-slate-200 rounded-xl p-4">
                  <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-semibold">{getDonationTitle(record)}</h3>
                      <p className="text-sm text-slate-500 mt-1">{getNgoName(record)}</p>
                      <p className="text-sm mt-2">Verified quantity: <b>{getQuantity(record)} {getUnit(record)}</b></p>
                      <p className="text-xs text-slate-500 mt-1">Current beneficiary estimate: {record.estimatedBeneficiaries ?? 0}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
                      <div className="w-full sm:w-48">
                        <label htmlFor={`edit-beneficiaries-${record.id}`} className="block text-xs font-semibold text-slate-600 mb-1">New beneficiary estimate</label>
                        <input id={`edit-beneficiaries-${record.id}`} type="number" min="0" step="1" inputMode="numeric"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          value={verifiedBeneficiaryEdits[record.id] ?? String(record.estimatedBeneficiaries ?? 0)}
                          onChange={e => setVerifiedBeneficiaryEdits(prev => ({ ...prev, [record.id]: e.target.value }))} />
                      </div>
                      <button className="btn btn-primary text-sm" disabled={busyId === record.id}
                        onClick={() => updateVerifiedBeneficiaries(record.id)}>
                        {busyId === record.id ? 'Saving…' : 'Save estimate'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div> : <div className="py-8 text-center text-sm text-slate-400">No verified impact records found.</div>}
          </section>
        </>
      )}
      <p className="text-xs text-slate-400 mt-5">{s?.note || 'Impact totals include verified impact records only.'}</p>
    </>
  );
}
