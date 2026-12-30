import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { PharmacistLayout } from '../components/PharmacistLayout';
import { useMedVerify } from '../context/MedVerifyContext';

export default function PharmacistReviewHistoryPage() {
  const { pharmacistRequests } = useMedVerify();
  const [query, setQuery] = useState('');

  const completed = pharmacistRequests.filter((r) => {
    const matchQ = `${r.id} ${r.patientName} ${r.medicineName} ${r.comments}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    return (r.status === 'Completed' || r.comments) && matchQ;
  });

  const badgeClass = (decision) => {
    if (decision === 'match') return 'bg-success-container text-on-success-container';
    if (decision === 'mismatch') return 'bg-error-container text-on-error-container';
    return 'bg-surface-subtle text-on-surface-muted';
  };

  const badgeLabel = (decision) => {
    if (decision === 'match') return 'Confirmed Match';
    if (decision === 'mismatch') return 'Confirmed Mismatch';
    return 'Unable to Verify';
  };

  return (
    <PharmacistLayout
      title="Timestamped Review History"
      headerRight={
        <Link to="/pharmacist" className="text-primary font-label text-label-md hover:underline">
          Back to Dashboard
        </Link>
      }
    >
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-on-surface-subtle absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search completed reviews..."
          className="w-full pl-9 pr-3 py-2 rounded-md border border-outline bg-surface-card font-body text-body-md focus:border-primary"
        />
      </div>

      <div className="flex flex-col gap-gutter-md">
        {completed.length === 0 ? (
          <div className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-xl text-center text-on-surface-muted font-body text-body-md">
            No completed review records match your search.
          </div>
        ) : (
          completed.map((item) => (
            <article
              key={item.id}
              className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-mono-md text-on-surface-muted">{item.id}</span>
                  <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${badgeClass(item.decision)}`}>
                    {badgeLabel(item.decision)}
                  </span>
                </div>
                <span className="font-mono text-label-sm text-on-surface-muted tabular-nums">
                  {item.timestamp}
                </span>
              </div>
              <h2 className="font-title text-title-lg text-on-surface">
                {item.patientName} — {item.medicineName} ({item.difference})
              </h2>
              <p className="font-body text-body-md text-on-surface-muted">
                <strong>{item.reviewedBy || 'Dr. Ananya Sharma'}:</strong>{' '}
                {item.comments || 'Review recorded and patient notified.'}
              </p>
            </article>
          ))
        )}
      </div>
    </PharmacistLayout>
  );
}
