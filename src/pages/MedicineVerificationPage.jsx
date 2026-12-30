import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  FileText,
  Pill,
  Languages,
  Volume2,
  UserCheck,
  Info,
} from 'lucide-react';
import { PatientLayout } from '../components/PatientLayout';
import { Modal } from '../components/Modal';
import { useMedVerify } from '../context/MedVerifyContext';

export default function MedicineVerificationPage() {
  const navigate = useNavigate();
  const {
    prescription,
    scannedMedicine,
    verificationResult,
    createPharmacistReviewRequest,
    t,
  } = useMedVerify();

  // Interactive demo state override allows inspecting all 3 verification states effortlessly
  const [overrideState, setOverrideState] = useState(null); // null | 'mismatch' | 'match' | 'unable'
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewNote, setReviewNote] = useState('');

  const rxMed = prescription?.medicines?.[0] || {
    medicineName: 'Paracetamol',
    strength: '500 mg',
    dosageForm: 'Tablet',
    dosage: '1 Tablet',
    frequency: 'twice daily after food',
  };

  const activeState = overrideState || verificationResult.overall;
  const displayedPackStrength =
    overrideState === 'match'
      ? rxMed.strength
      : overrideState === 'unable'
        ? 'Unreadable'
        : overrideState === 'mismatch'
          ? rxMed.strength === '650 mg'
            ? '500 mg'
            : '650 mg'
          : scannedMedicine?.strength || 'Unreadable';

  const handleRequestReview = (e) => {
    e.preventDefault();
    const req = createPharmacistReviewRequest(reviewNote.trim());
    setReviewModalOpen(false);
    setReviewNote('');
    navigate(`/pharmacist/reviews/${req.id}`);
  };

  return (
    <PatientLayout activeNav="verify">
      <div className="max-w-6xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Medicine Verification
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Side-by-side AI comparison between your doctor&apos;s prescription and your scanned medicine package.
            </p>
          </div>

          {/* Interactive State Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-surface-card border border-outline-subtle self-start">
            <button
              type="button"
              onClick={() => setOverrideState('mismatch')}
              className={`px-3 py-1.5 rounded-md font-label text-label-sm transition-colors ${
                activeState === 'mismatch'
                  ? 'bg-warning-container text-on-warning-container'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Possible Mismatch
            </button>
            <button
              type="button"
              onClick={() => setOverrideState('match')}
              className={`px-3 py-1.5 rounded-md font-label text-label-sm transition-colors ${
                activeState === 'match'
                  ? 'bg-success-container text-on-success-container'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Appears to Match
            </button>
            <button
              type="button"
              onClick={() => setOverrideState('unable')}
              className={`px-3 py-1.5 rounded-md font-label text-label-sm transition-colors ${
                activeState === 'unable'
                  ? 'bg-surface-subtle text-on-surface'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Unable to Verify
            </button>
          </div>
        </div>

        {/* Result Banner */}
        {activeState === 'mismatch' && (
          <section
            role="alert"
            className="bg-warning-container border border-warning-border rounded-xl p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md shadow-sm"
          >
            <div className="flex items-start gap-gutter-md">
              <div className="w-12 h-12 rounded-full bg-warning text-on-warning flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-sm text-on-warning-container">
                  {t.warnings.mismatchDetected}
                </h2>
                <p className="font-body text-body-md text-on-warning-container">
                  <strong>Prescription strength: {rxMed.strength}</strong> •{' '}
                  <strong>Scanned medicine strength: {displayedPackStrength}</strong>
                </p>
                <p className="font-body text-body-sm text-on-warning-container">
                  {t.warnings.mismatchSummary}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReviewModalOpen(true)}
              className="px-gutter-lg py-3 rounded-md bg-on-warning-container text-surface-card font-label text-label-lg shrink-0 hover:opacity-95 text-center transition-opacity"
            >
              {t.common.requestPharmacistReview}
            </button>
          </section>
        )}

        {activeState === 'match' && (
          <section
            role="status"
            className="bg-success-container border border-success-border rounded-xl p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md shadow-sm"
          >
            <div className="flex items-start gap-gutter-md">
              <div className="w-12 h-12 rounded-full bg-success text-on-success flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-sm text-on-success-container">
                  Information Appears to Match
                </h2>
                <p className="font-body text-body-md text-on-success-container">
                  Prescription and scanned package both list{' '}
                  <strong>
                    {rxMed.medicineName} {rxMed.strength} {scannedMedicine?.dosageForm || 'Tablet'}
                  </strong>
                  .
                </p>
                <p className="font-body text-body-sm text-on-success-container">
                  {t.warnings.matchSummary}
                </p>
              </div>
            </div>
            <Link
              to="/reminders"
              className="px-gutter-lg py-3 rounded-md bg-success-dark text-on-success-dark font-label text-label-lg shrink-0 hover:opacity-95 text-center"
            >
              Set Medicine Reminder
            </Link>
          </section>
        )}

        {activeState === 'unable' && (
          <section
            role="alert"
            className="bg-surface-subtle border border-outline rounded-xl p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md shadow-sm"
          >
            <div className="flex items-start gap-gutter-md">
              <div className="w-12 h-12 rounded-full bg-outline text-on-surface flex items-center justify-center shrink-0">
                <HelpCircle className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Unable to Verify Automatically
                </h2>
                <p className="font-body text-body-md text-on-surface-muted">{t.warnings.unableSummary}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReviewModalOpen(true)}
              className="px-gutter-lg py-3 rounded-md bg-primary text-on-primary font-label text-label-lg shrink-0 hover:bg-primary-hover text-center"
            >
              {t.common.requestPharmacistReview}
            </button>
          </section>
        )}

        {/* Side-by-Side Comparison Cards */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
          <article className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between pb-gutter-sm border-b border-outline-subtle">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded-md bg-primary-container text-primary flex items-center justify-center">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-title text-title-lg text-on-surface">Doctor&apos;s Prescription</h3>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    Confirmed by Patient • {prescription?.date || '30 Dec 2026'}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                Reference
              </span>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              <div className="p-3 rounded-md bg-success-container/60 border border-success-border flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-muted">Medicine Name</span>
                <span className="inline-flex items-center gap-1.5 font-title text-title-md text-on-surface">
                  <CheckCircle2 className="w-4 h-4 text-success-dark shrink-0" aria-hidden="true" />
                  {rxMed.medicineName}
                </span>
              </div>

              <div
                className={`p-3 rounded-md border flex items-center justify-between gap-2 ${
                  activeState === 'match'
                    ? 'bg-success-container/60 border-success-border'
                    : activeState === 'unable'
                      ? 'bg-surface-subtle border-outline'
                      : 'bg-warning-container/70 border-warning-border'
                }`}
              >
                <span
                  className={`font-label text-label-md ${
                    activeState === 'mismatch' ? 'text-on-warning-container' : 'text-on-surface-muted'
                  }`}
                >
                  Strength
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-mono-md font-semibold ${
                    activeState === 'mismatch'
                      ? 'text-on-warning-container'
                      : activeState === 'match'
                        ? 'text-on-surface'
                        : 'text-on-surface-muted'
                  }`}
                >
                  {activeState === 'match' ? (
                    <CheckCircle2 className="w-4 h-4 text-success-dark" aria-hidden="true" />
                  ) : activeState === 'unable' ? (
                    <HelpCircle className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  )}
                  {rxMed.strength}
                </span>
              </div>

              <div className="p-3 rounded-md bg-success-container/60 border border-success-border flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-muted">Dosage Form</span>
                <span className="inline-flex items-center gap-1.5 font-title text-title-md text-on-surface">
                  <CheckCircle2 className="w-4 h-4 text-success-dark shrink-0" aria-hidden="true" />
                  {rxMed.dosageForm || 'Tablet'}
                </span>
              </div>

              <div className="p-3 rounded-md bg-surface border border-outline-subtle flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-muted">Prescribed Schedule</span>
                <span className="font-body text-body-md text-on-surface text-right">
                  {rxMed.dosage} {rxMed.frequency}
                </span>
              </div>
            </div>
          </article>

          <article className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between pb-gutter-sm border-b border-outline-subtle">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded-md bg-secondary-container text-secondary-dark flex items-center justify-center">
                  <Pill className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-title text-title-lg text-on-surface">Scanned Medicine</h3>
                  <p className="font-body text-body-sm text-on-surface-muted">AI-Extracted from Package</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                Package
              </span>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              <div className="p-3 rounded-md bg-success-container/60 border border-success-border flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-muted">Medicine Name</span>
                <span className="inline-flex items-center gap-1.5 font-title text-title-md text-on-surface">
                  <CheckCircle2 className="w-4 h-4 text-success-dark shrink-0" aria-hidden="true" />
                  {scannedMedicine?.medicineName || 'Paracetamol'}
                </span>
              </div>

              <div
                className={`p-3 rounded-md border flex items-center justify-between gap-2 ${
                  activeState === 'match'
                    ? 'bg-success-container/60 border-success-border'
                    : activeState === 'unable'
                      ? 'bg-surface-subtle border-outline'
                      : 'bg-warning-container/70 border-warning-border'
                }`}
              >
                <span
                  className={`font-label text-label-md ${
                    activeState === 'mismatch' ? 'text-on-warning-container' : 'text-on-surface-muted'
                  }`}
                >
                  Strength
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-mono-md font-semibold ${
                    activeState === 'mismatch'
                      ? 'text-on-warning-container'
                      : activeState === 'match'
                        ? 'text-on-surface'
                        : 'text-on-surface-muted'
                  }`}
                >
                  {activeState === 'match' ? (
                    <CheckCircle2 className="w-4 h-4 text-success-dark" aria-hidden="true" />
                  ) : activeState === 'unable' ? (
                    <HelpCircle className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  )}
                  {displayedPackStrength}
                </span>
              </div>

              <div className="p-3 rounded-md bg-success-container/60 border border-success-border flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-muted">Dosage Form</span>
                <span className="inline-flex items-center gap-1.5 font-title text-title-md text-on-surface">
                  <CheckCircle2 className="w-4 h-4 text-success-dark shrink-0" aria-hidden="true" />
                  {scannedMedicine?.dosageForm || 'Tablet'}
                </span>
              </div>

              <div className="p-3 rounded-md bg-surface-subtle border border-outline-subtle flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-muted">Batch / Expiry</span>
                <span className="font-mono text-mono-md text-on-surface-muted">
                  {scannedMedicine?.batchNumber || '—'} • Exp {scannedMedicine?.expiryDate || '—'}
                </span>
              </div>
            </div>
          </article>
        </section>

        {/* Action Bar */}
        <section className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Link
              to="/explain"
              className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shadow-sm transition-colors"
            >
              <Languages className="w-5 h-5" aria-hidden="true" />
              <span>Explain in My Language</span>
            </Link>
            <Link
              to="/explain#audio"
              className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-secondary-dark text-on-secondary-dark hover:opacity-95 font-label text-label-lg shadow-sm transition-opacity"
            >
              <Volume2 className="w-5 h-5" aria-hidden="true" />
              <span>Listen to Explanation</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setReviewModalOpen(true)}
              className="inline-flex items-center gap-2 px-gutter-md py-3 rounded-md border border-primary-border bg-primary-container text-on-primary-container hover:opacity-90 font-label text-label-md transition-opacity"
            >
              <UserCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t.common.requestPharmacistReview}</span>
            </button>
            <Link
              to="/medicine-info"
              className="inline-flex items-center gap-2 px-gutter-md py-3 rounded-md border border-outline-subtle bg-surface text-on-surface hover:border-primary font-label text-label-md transition-colors"
            >
              <Info className="w-4 h-4" aria-hidden="true" />
              <span>View Comparison Details</span>
            </Link>
          </div>
        </section>
      </div>

      {/* Request Pharmacist Review Modal */}
      <Modal
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title="Request Licensed Pharmacist Review"
      >
        <form onSubmit={handleRequestReview} className="flex flex-col gap-gutter-md">
          <p className="font-body text-body-md text-on-surface-muted">
            Your prescription image, medicine package scan, and detected difference will be sent securely to a
            licensed pharmacist for human verification.
          </p>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Optional note for pharmacist</span>
            <textarea
              rows={3}
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder="e.g., Pharmacy gave me 650 mg instead of 500 mg..."
              className="w-full px-3 py-2.5 rounded-md border border-outline bg-surface-card font-body text-body-md focus:border-primary"
            />
          </label>
          <div className="flex items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={() => setReviewModalOpen(false)}
              className="px-gutter-md py-2.5 rounded-md border border-outline-subtle text-on-surface-muted font-label text-label-md"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"
            >
              Submit Review Request
            </button>
          </div>
        </form>
      </Modal>
    </PatientLayout>
  );
}
