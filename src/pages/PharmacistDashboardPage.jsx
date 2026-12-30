import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, CheckCircle2 } from 'lucide-react';
import { PharmacistLayout } from '../components/PharmacistLayout';
import { useMedVerify } from '../context/MedVerifyContext';

export default function PharmacistDashboardPage() {
  const { pharmacistRequests, pharmacist, setPharmacist, showToast } = useMedVerify();
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('tab');

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [profName, setProfName] = useState(pharmacist.name);
  const [profLicense, setProfLicense] = useState(pharmacist.license);
  const [autoNotify, setAutoNotify] = useState(true);

  const pendingCount = pharmacistRequests.filter((r) => r.status === 'Pending').length;
  const completedCount = pharmacistRequests.filter((r) => r.status === 'Completed').length;
  const flaggedCount = pharmacistRequests.filter((r) => r.decision === 'mismatch').length;

  const filtered = pharmacistRequests.filter((r) => {
    const matchQ = `${r.id} ${r.patientName} ${r.medicineName} ${r.difference}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    const matchS = statusFilter === 'all' || r.status === statusFilter;
    return matchQ && matchS;
  });

  if (tab === 'profile') {
    return (
      <PharmacistLayout title="Pharmacist Profile">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPharmacist((prev) => ({ ...prev, name: profName, license: profLicense }));
            showToast('Pharmacist profile updated.', 'success');
          }}
          className="max-w-xl bg-surface-card rounded-xl border border-outline-subtle p-gutter-xl shadow-sm flex flex-col gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-md pb-gutter-sm border-b border-outline-subtle">
            <img
              src={pharmacist.avatar}
              alt={pharmacist.name}
              className="w-16 h-16 rounded-full object-cover border border-outline-subtle"
            />
            <div>
              <h2 className="font-title text-title-lg text-on-surface">{pharmacist.name}</h2>
              <p className="font-mono text-mono-md text-on-surface-muted">{pharmacist.license}</p>
            </div>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Full Name</span>
            <input
              type="text"
              value={profName}
              onChange={(e) => setProfName(e.target.value)}
              className="px-3 py-2.5 rounded-md border border-outline bg-surface-card font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">State Council License Number</span>
            <input
              type="text"
              value={profLicense}
              onChange={(e) => setProfLicense(e.target.value)}
              className="px-3 py-2.5 rounded-md border border-outline bg-surface-card font-mono text-mono-md"
            />
          </label>
          <button
            type="submit"
            className="self-start px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"
          >
            Save Profile
          </button>
        </form>
      </PharmacistLayout>
    );
  }

  if (tab === 'settings') {
    return (
      <PharmacistLayout title="Portal Settings">
        <div className="max-w-xl bg-surface-card rounded-xl border border-outline-subtle p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-on-surface">Clinical Review Preferences</h2>
          <label className="flex items-center justify-between p-3 rounded-md bg-surface border border-outline-subtle cursor-pointer">
            <span className="font-body text-body-md text-on-surface">
              Notify patients automatically in their preferred regional language
            </span>
            <input
              type="checkbox"
              checked={autoNotify}
              onChange={(e) => {
                setAutoNotify(e.target.checked);
                showToast('Clinical notification preference updated.', 'info');
              }}
              className="w-5 h-5 text-primary rounded border-outline"
            />
          </label>
          <div className="p-3 rounded-md bg-success-container border border-success-border text-on-success-container flex items-center gap-2 font-body text-body-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Patient &amp; Pharmacist portals are strictly separated.</span>
          </div>
        </div>
      </PharmacistLayout>
    );
  }

  return (
    <PharmacistLayout title="Pharmacist Verification Queue">
      {/* 4 Metric Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="bg-surface-card rounded-lg border border-outline-subtle p-gutter-md shadow-sm">
          <p className="font-label text-label-sm text-on-surface-muted">Total Requests</p>
          <p className="font-headline text-headline-md text-on-surface tabular-nums mt-1">
            {139 + pharmacistRequests.length}
          </p>
        </div>
        <div className="bg-surface-card rounded-lg border border-warning-border p-gutter-md shadow-sm">
          <p className="font-label text-label-sm text-on-warning-container">Pending Verification</p>
          <p className="font-headline text-headline-md text-on-warning-container tabular-nums mt-1">
            {pendingCount}
          </p>
        </div>
        <div className="bg-surface-card rounded-lg border border-success-border p-gutter-md shadow-sm">
          <p className="font-label text-label-sm text-on-success-container">Completed Reviews</p>
          <p className="font-headline text-headline-md text-success-dark tabular-nums mt-1">
            {132 + completedCount}
          </p>
        </div>
        <div className="bg-surface-card rounded-lg border border-error-border p-gutter-md shadow-sm">
          <p className="font-label text-label-sm text-on-error-container">Flagged Mismatches</p>
          <p className="font-headline text-headline-md text-error-dark tabular-nums mt-1">
            {17 + flaggedCount}
          </p>
        </div>
      </section>

      {/* Search & Filter Table */}
      <section
        id="requests"
        className="bg-surface-card rounded-xl border border-outline-subtle shadow-sm overflow-hidden"
      >
        <div className="p-gutter-md border-b border-outline-subtle flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-on-surface-subtle absolute left-3 top-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patient, ID, or medicine..."
              className="w-full pl-9 pr-3 py-2 rounded-md border border-outline bg-surface font-body text-body-md focus:border-primary"
            />
          </div>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-md border border-outline bg-surface font-label text-label-md focus:border-primary"
          >
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface border-b border-outline-subtle">
              <tr>
                <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-muted whitespace-nowrap">
                  Request ID
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-muted whitespace-nowrap">
                  Patient Name
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-muted whitespace-nowrap">
                  Medicine Name
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-muted whitespace-nowrap">
                  Detected Difference
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-muted whitespace-nowrap">
                  Date
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-muted whitespace-nowrap">
                  Status
                </th>
                <th className="px-gutter-md py-3 font-label text-label-sm text-on-surface-muted whitespace-nowrap">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-subtle">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-gutter-md py-8 text-center text-on-surface-muted font-body text-body-md">
                    No verification requests match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((req) => (
                  <tr key={req.id} className="hover:bg-surface/60 transition-colors">
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-on-surface whitespace-nowrap">
                      {req.id}
                    </td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface whitespace-nowrap">
                      {req.patientName}
                    </td>
                    <td className="px-gutter-md py-3.5 font-title text-title-md text-on-surface whitespace-nowrap">
                      {req.medicineName}
                    </td>
                    <td
                      className={`px-gutter-md py-3.5 font-body text-body-sm ${
                        req.decision === 'mismatch'
                          ? 'text-on-warning-container'
                          : req.decision === 'match'
                            ? 'text-success-dark'
                            : 'text-on-surface-muted'
                      }`}
                    >
                      {req.difference}
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-md text-on-surface-muted tabular-nums whitespace-nowrap">
                      {req.date}
                    </td>
                    <td className="px-gutter-md py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                          req.status === 'Pending'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="px-gutter-md py-3.5 whitespace-nowrap">
                      <Link
                        to={req.status === 'Pending' ? `/pharmacist/reviews/${req.id}` : '/pharmacist/history'}
                        className="text-primary font-label text-label-md hover:underline"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </PharmacistLayout>
  );
}
