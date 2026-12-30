import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PharmacistLayout } from '../components/PharmacistLayout';
import { useMedVerify } from '../context/MedVerifyContext';
import { getLanguageMeta } from '../i18n/translations';
import { medverifyApi } from '../services/api';

export default function PharmacistReviewDetailsPage() {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const { pharmacistRequests, submitPharmacistReviewDecision, showToast } = useMedVerify();

  const req =
    pharmacistRequests.find((r) => r.id === requestId) ||
    pharmacistRequests.find((r) => r.status === 'Pending') ||
    pharmacistRequests[0];

  const [decision, setDecision] = useState(req?.decision || 'mismatch');
  const [comments, setComments] = useState(
    req?.comments ||
      `Confirmed strength mismatch: Doctor prescribed ${req?.rxStrength || '500 mg'} ${req?.medicineName || 'Paracetamol'}, but the dispensed strip is ${req?.packStrength || '650 mg'}. Please return to your pharmacy to exchange before taking.`
  );
  const [submitting, setSubmitting] = useState(false);

  const langMeta = getLanguageMeta(req?.preferredLanguage || 'kn');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comments.trim()) {
      showToast('Please enter clinical guidance comments for the patient.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await medverifyApi.submitPharmacistReview(req.id, { decision, comments });
      submitPharmacistReviewDecision(req.id, decision, comments.trim());
      navigate('/pharmacist/history');
    } catch (err) {
      showToast(err.message || 'Unable to submit review.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PharmacistLayout
      title={`Review Request ${req?.id || 'MV-REQ-904'}`}
      headerLeft={
        <Link
          to="/pharmacist"
          className="text-primary hover:underline font-label text-label-md inline-flex items-center gap-1 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Back to Queue</span>
        </Link>
      }
      headerRight={
        <span
          className={`px-3 py-1 rounded-full font-label text-label-sm ${
            req?.status === 'Completed'
              ? 'bg-success-container text-on-success-container'
              : 'bg-warning-container text-on-warning-container'
          }`}
        >
          {req?.status === 'Completed' ? 'Completed Review' : 'Pending Clinical Review'}
        </span>
      }
    >
      {/* Limited Patient Info & AI Finding */}
      <section className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-sm text-on-surface-muted">Patient (Limited Clinical View)</p>
          <p className="font-title text-title-lg text-on-surface">
            {req?.patientName} • Age {req?.patientAge} • Preferred Language: {langMeta.display}
          </p>
        </div>
        <div className="px-gutter-md py-2 rounded-lg bg-warning-container border border-warning-border text-on-warning-container font-label text-label-md">
          {req?.flag}
        </div>
      </section>

      {/* Side-by-Side Images & OCR Data */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        <div className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-on-surface">Prescription Image &amp; OCR Extraction</h2>
          <img
            src={req?.rxImage || '/assets/sample-prescription.png'}
            alt="Prescription scan"
            className="w-full h-56 object-cover rounded-lg border border-outline-subtle"
          />
          <div className="p-3 rounded-md bg-surface border border-outline-subtle font-body text-body-md space-y-1">
            <p>
              <strong>Medicine:</strong> {req?.medicineName}
            </p>
            <p>
              <strong>Strength:</strong>{' '}
              <span className="font-mono text-on-warning-container font-semibold">{req?.rxStrength}</span>
            </p>
            <p>
              <strong>Dosage:</strong> {req?.dosage}
            </p>
          </div>
        </div>

        <div className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-on-surface">Medicine Package Image &amp; Extraction</h2>
          <img
            src={req?.medImage || '/assets/sample-medicine.png'}
            alt="Medicine package scan"
            className="w-full h-56 object-cover rounded-lg border border-outline-subtle"
          />
          <div className="p-3 rounded-md bg-surface border border-outline-subtle font-body text-body-md space-y-1">
            <p>
              <strong>Medicine:</strong> {req?.medicineName}
            </p>
            <p>
              <strong>Strength:</strong>{' '}
              <span className="font-mono text-on-warning-container font-semibold">{req?.packStrength}</span>
            </p>
            <p>
              <strong>Batch / Expiry:</strong> {req?.batchExpiry}
            </p>
          </div>
        </div>
      </section>

      {/* Clinical Decision Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <h2 className="font-title text-title-lg text-on-surface">Pharmacist Clinical Decision</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
          {[
            { value: 'match', label: 'Confirmed match' },
            { value: 'mismatch', label: 'Confirmed mismatch' },
            { value: 'unable', label: 'Unable to verify' },
          ].map((opt) => {
            const selected = decision === opt.value;
            return (
              <label
                key={opt.value}
                className={`p-3 rounded-md flex items-center gap-2 cursor-pointer transition-colors ${
                  selected
                    ? opt.value === 'mismatch'
                      ? 'border-2 border-warning bg-warning-container/40'
                      : opt.value === 'match'
                        ? 'border-2 border-success bg-success-container/40'
                        : 'border-2 border-primary bg-primary-container/40'
                    : 'border border-outline-subtle hover:border-primary'
                }`}
              >
                <input
                  type="radio"
                  name="decision"
                  value={opt.value}
                  checked={selected}
                  onChange={() => setDecision(opt.value)}
                  className="text-primary focus:ring-primary"
                />
                <span className="font-label text-label-md">{opt.label}</span>
              </label>
            );
          })}
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-on-surface">
            Pharmacist comments (translated for patient)
          </span>
          <textarea
            rows={3}
            required
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            className="w-full px-gutter-md py-3 rounded-md border border-outline bg-surface-card font-body text-body-md focus:border-primary"
          />
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-gutter-xl py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg shadow-sm transition-colors"
          >
            {submitting ? 'Submitting Review...' : 'Submit Pharmacist Review'}
          </button>
        </div>
      </form>
    </PharmacistLayout>
  );
}
