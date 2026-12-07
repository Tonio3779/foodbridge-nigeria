import React, { useEffect, useState } from 'react';
import { MapPin, PackageCheck, Sparkles, X } from 'lucide-react';
import { api } from '../lib/api';

type Recommendation = {
  organization: {
    id: string;
    name: string;
    type: string;
    city: string;
    state: string;
    verificationStatus: string;
  };
  score: number;
  categoryScore: number;
  capacityScore: number;
  locationScore: number;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH';
  reasons: string[];
};

type RecommendationResponse = {
  donation: {
    id: string;
    title: string;
    category: string;
    availableQuantity: number;
    unit: string;
    city: string;
    state: string;
    collectionDeadline: string;
  };
  totalEligibleOrganizations: number;
  recommendations: Recommendation[];
};

type Props = {
  donationId: string;
  onClose: () => void;
};

const urgencyStyles: Record<Recommendation['urgency'], string> = {
  LOW: 'bg-slate-100 text-slate-700',
  MEDIUM: 'bg-amber-100 text-amber-800',
  HIGH: 'bg-red-100 text-red-700',
};

function ScoreBar({ label, score, maximum }: { label: string; score: number; maximum: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-slate-500">{label}</span>
        <b className="text-slate-700">{score}/{maximum}</b>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-leaf"
          style={{ width: `${Math.max(0, Math.min(100, (score / maximum) * 100))}%` }}
        />
      </div>
    </div>
  );
}

export default function SmartRescueRecommendations({ donationId, onClose }: Props) {
  const [data, setData] = useState<RecommendationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await api<RecommendationResponse>(
          `/smart-rescue/donations/${donationId}/recommendations`,
        );
        if (active) setData(result);
      } catch (e) {
        if (active) setError((e as Error).message || 'Could not load recommendations.');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [donationId]);

  return (
    <section className="panel p-5 mt-5" aria-live="polite">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2 text-leaf text-xs uppercase tracking-widest font-bold">
            <Sparkles size={15} /> Smart Rescue Engine
          </div>
          <h2 className="text-lg font-bold text-slate-800 mt-1">Recommended receiving organizations</h2>
          <p className="text-sm text-slate-500 mt-1">
            Verified NGOs and food banks ranked by category, collection capacity and location suitability.
          </p>
        </div>
        <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700" aria-label="Close recommendations">
          <X size={19} />
        </button>
      </div>

      {loading && <div className="py-8 text-center text-sm text-slate-500">Finding suitable verified organizations…</div>}

      {!loading && error && (
        <div className="bg-red-50 text-red-700 rounded-lg p-3 text-sm">
          {error}
          <p className="mt-1 text-xs">Recommendations are available only for active donations before their collection deadline and expiry date.</p>
        </div>
      )}

      {!loading && !error && data && (
        <>
          <div className="rounded-xl bg-cream p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-slate-800">{data.donation.title}</div>
              <div className="text-xs text-slate-500 mt-1">
                {data.donation.availableQuantity} {data.donation.unit} · {data.donation.category.replaceAll('_', ' ')}
              </div>
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <MapPin size={14} /> {data.donation.city}, {data.donation.state}
            </div>
          </div>

          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800">Eligible organizations</h3>
            <span className="tag">{data.totalEligibleOrganizations} verified</span>
          </div>

          {data.recommendations.length === 0 ? (
            <div className="text-center py-8 text-sm text-slate-500">
              No verified NGOs or food banks are currently eligible for this donation.
            </div>
          ) : (
            <div className="grid gap-3">
              {data.recommendations.map((item, index) => (
                <article key={item.organization.id} className="border border-slate-200 rounded-xl p-4">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-leaf">#{index + 1}</span>
                        <h4 className="font-bold text-slate-800">{item.organization.name}</h4>
                        <span className="tag">{item.organization.type.replaceAll('_', ' ')}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <MapPin size={13} /> {item.organization.city}, {item.organization.state}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-2xl font-bold text-forest tabular-nums">{item.score}<span className="text-sm text-slate-400">/100</span></div>
                        <div className="text-[11px] text-slate-400">Suitability score</div>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${urgencyStyles[item.urgency]}`}>
                        {item.urgency} URGENCY
                      </span>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3 mt-4">
                    <ScoreBar label="Category fit" score={item.categoryScore} maximum={40} />
                    <ScoreBar label="Capacity fit" score={item.capacityScore} maximum={30} />
                    <ScoreBar label="Location fit" score={item.locationScore} maximum={30} />
                  </div>

                  <div className="mt-4">
                    <div className="text-xs font-semibold text-slate-600 mb-2">Why this organization was ranked here</div>
                    <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1">
                      {item.reasons.map((reason, reasonIndex) => (
                        <li key={`${item.organization.id}-${reasonIndex}`} className="text-xs text-slate-500 flex items-start gap-2">
                          <span className="text-leaf mt-0.5">•</span>{reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500 flex items-start gap-2">
            <PackageCheck size={15} className="shrink-0 mt-0.5" />
            These are decision-support recommendations only. No organization is automatically selected or assigned; continue using the existing donation request and approval process.
          </div>
        </>
      )}
    </section>
  );
}
