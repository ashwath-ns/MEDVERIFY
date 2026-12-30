import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { PatientLayout } from '../components/PatientLayout';
import { Modal } from '../components/Modal';
import { useMedVerify } from '../context/MedVerifyContext';

export default function PrescriptionHistoryPage() {
  const { history, deleteHistoryRecord } = useMedVerify();
  const [tab, setTab] = useState('all'); // all | prescription | scan | verification
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = history.filter((rec) => {
    const matchTab = tab === 'all' || rec.type === tab;
    const matchQ = `${rec.id} ${rec.title} ${rec.medicineName} ${rec.clinic} ${rec.summary}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    return matchTab && matchQ;
  });

  const tabs = [
    { key: 'all', label: 'All Records' },
    { key: 'verification', label: 'Verifications' },
    { key: 'prescription', label: 'Prescriptions' },
    { key: 'scan', label: 'Medicine Scans' },
  ];

  return (
    <PatientLayout activeNav="history">
      <div className="max-w-6xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Prescription History
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Your private prescription scans, medicine verifications, and pharmacist review statuses.
            </p>
          </div>
          <Link
            to="/scan-prescription"
            className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shadow-sm self-start"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New Scan</span>
          </Link>
        </div>

        {/* Filter Tabs & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-surface-card border border-outline-subtle self-start">
            {tabs.map((tItem) => (
              <button
                key={tItem.key}
                type="button"
                onClick={() => setTab(tItem.key)}
                className={`px-3 py-1.5 rounded-md font-label text-label-sm transition-colors ${
                  tab === tItem.key
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                {tItem.label}
              </button>
            ))}
          </div>

          <label className="relative w-full md:w-72">
            <span className="sr-only">Search history</span>
            <Search
              className="w-4 h-4 text-on-surface-subtle absolute left-3 top-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search medicine, clinic, or ID..."
              className="w-full pl-9 pr-3 py-2 rounded-md border border-outline bg-surface-card font-body text-body-md focus:border-primary"
            />
          </label>
        </div>

        {/* Records */}
        <div className="flex flex-col gap-gutter-md">
          {filtered.length === 0 ? (
            <div className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-xl text-center text-on-surface-muted font-body text-body-md">
              No matching records found. Try clearing your filter or start a new scan.
            </div>
          ) : (
            filtered.map((rec) => {
              const isMismatch = rec.aiStatus === 'mismatch' && rec.reviewStatus !== 'Confirmed Match';
              return (
                <article
                  key={rec.id}
                  className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-mono-md text-on-surface-muted tabular-nums">
                        {rec.date}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border font-label text-label-sm ${
                          isMismatch
                            ? 'bg-warning-container text-on-warning-container border-warning-border'
                            : 'bg-success-container text-on-success-container border-success-border'
                        }`}
                      >
                        {isMismatch ? 'AI: Mismatch Detected' : rec.reviewStatus}
                      </span>
                      {rec.reviewStatus === 'Pending' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                          Pharmacist Review: Pending
                        </span>
                      )}
                    </div>
                    <h2 className="font-title text-title-lg text-on-surface">{rec.title}</h2>
                    <p className="font-body text-body-sm text-on-surface-muted">
                      {rec.clinic} • Request ID: {rec.id}
                    </p>
                  </div>
                  <div className="flex items-center gap-gutter-sm shrink-0">
                    <Link
                      to={rec.type === 'verification' ? (isMismatch ? '/verify' : '/explain') : '/medicine-info'}
                      className={`px-gutter-md py-2 rounded-md font-label text-label-md transition-colors ${
                        isMismatch
                          ? 'bg-primary text-on-primary hover:bg-primary-hover'
                          : 'border border-outline-subtle bg-surface text-primary hover:border-primary'
                      }`}
                    >
                      View Record
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(rec)}
                      className="px-3 py-2 rounded-md border border-error-border text-error-dark hover:bg-error-container font-label text-label-md transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete prescription record?"
        maxWidth="max-w-sm"
      >
        <p className="font-body text-body-md text-on-surface-muted">
          This action permanently removes{' '}
          <strong className="text-on-surface">{deleteTarget?.title}</strong> from your local history.
        </p>
        <div className="flex items-center justify-end gap-gutter-sm pt-2">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="px-gutter-md py-2 rounded-md border border-outline-subtle font-label text-label-md text-on-surface-muted"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (deleteTarget) deleteHistoryRecord(deleteTarget.id);
              setDeleteTarget(null);
            }}
            className="px-gutter-md py-2 rounded-md bg-error-dark text-on-error-dark font-label text-label-md hover:opacity-95"
          >
            Delete Record
          </button>
        </div>
      </Modal>
    </PatientLayout>
  );
}
