import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Cpu, RotateCcw, Info, ArrowRight, AlertTriangle } from 'lucide-react';
import { PatientLayout } from '../components/PatientLayout';
import { useMedVerify } from '../context/MedVerifyContext';
import { isExpiryDateExpired } from '../utils/comparisonEngine';

export default function MedicineExtractionPage() {
  const navigate = useNavigate();
  const { scannedMedicine, setScannedMedicine, addHistoryRecord, showToast } = useMedVerify();
  const [form, setForm] = useState({
    medicineName: scannedMedicine?.medicineName || 'Paracetamol',
    strength: scannedMedicine?.strength || '650 mg',
    dosageForm: scannedMedicine?.dosageForm || 'Tablet',
    manufacturer: scannedMedicine?.manufacturer || 'Apex Lifesciences Pvt. Ltd.',
    batchNumber: scannedMedicine?.batchNumber || 'PCM-2409A',
    expiryDate: scannedMedicine?.expiryDate || '08/2028',
  });

  const expiryCheck = isExpiryDateExpired(form.expiryDate);

  const handleContinue = (e) => {
    e.preventDefault();
    if (!form.medicineName.trim()) {
      showToast('Please enter the medicine name shown on the package.', 'error');
      return;
    }
    setScannedMedicine((prev) => ({
      ...prev,
      ...form,
      scannedAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    }));
    addHistoryRecord({
      id: `MV-MED-${Math.floor(850 + Math.random() * 140)}`,
      type: 'scan',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      title: `${form.medicineName} ${form.strength} ${form.dosageForm} Scan`,
      medicineName: form.medicineName,
      rxStrength: '—',
      packStrength: form.strength,
      clinic: form.manufacturer || 'Package Scan',
      aiStatus: expiryCheck.expired ? 'mismatch' : 'match',
      reviewStatus: expiryCheck.expired ? 'Expired Alert' : 'Verified',
      reviewer: 'AI Scan',
      summary: `Batch ${form.batchNumber || '—'} • Exp ${form.expiryDate || '—'}`,
      rxImage: null,
      medImage: scannedMedicine?.image || '/assets/sample-medicine.png',
    });
    showToast('Package details saved. Running comparison...', 'success');
    navigate('/verify');
  };

  return (
    <PatientLayout activeNav="scan">
      <div className="max-w-6xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Medicine Extraction Results
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Confirm the details read from your medicine package before comparing with your prescription.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm self-start shrink-0">
            <Cpu className="w-4 h-4 text-secondary-dark" aria-hidden="true" />
            <span>AI-Extracted Package Details</span>
          </span>
        </div>

        {expiryCheck.expired && (
          <div
            role="alert"
            className="p-gutter-md rounded-lg bg-error-container border border-error-border text-on-error-container flex items-start gap-gutter-sm"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-title text-title-md">Expired Medicine Detected</p>
              <p className="font-body text-body-sm">
                The expiry date ({form.expiryDate}) appears to have passed. Do not consume expired medicine.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-4 bg-surface-card rounded-xl border border-outline-subtle p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
            <p className="font-label text-label-md text-on-surface-muted">Scanned Medicine Package</p>
            <img
              src={scannedMedicine?.image || '/assets/sample-medicine.png'}
              alt="Scanned medicine package"
              className="w-full h-64 object-cover rounded-lg border border-outline-subtle"
            />
            <Link
              to="/scan-medicine"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md border border-outline-subtle bg-surface text-on-surface hover:border-primary font-label text-label-md transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Rescan Package</span>
            </Link>
          </div>

          <form
            onSubmit={handleContinue}
            className="lg:col-span-8 bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Medicine name</span>
                <input
                  type="text"
                  required
                  value={form.medicineName}
                  onChange={(e) => setForm((f) => ({ ...f, medicineName: e.target.value }))}
                  className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-body text-body-md"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Strength</span>
                <input
                  type="text"
                  value={form.strength}
                  onChange={(e) => setForm((f) => ({ ...f, strength: e.target.value }))}
                  placeholder="e.g., 500 mg"
                  className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-mono text-mono-md"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Dosage form</span>
                <input
                  type="text"
                  value={form.dosageForm}
                  onChange={(e) => setForm((f) => ({ ...f, dosageForm: e.target.value }))}
                  className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-body text-body-md"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Manufacturer</span>
                <input
                  type="text"
                  value={form.manufacturer}
                  onChange={(e) => setForm((f) => ({ ...f, manufacturer: e.target.value }))}
                  className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-body text-body-md"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Batch number (if readable)</span>
                <input
                  type="text"
                  value={form.batchNumber}
                  onChange={(e) => setForm((f) => ({ ...f, batchNumber: e.target.value }))}
                  className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-mono text-mono-md"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Expiry date (MM/YYYY)
                </span>
                <input
                  type="text"
                  value={form.expiryDate}
                  onChange={(e) => setForm((f) => ({ ...f, expiryDate: e.target.value }))}
                  placeholder="MM/YYYY"
                  className={`w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border focus:border-primary font-mono text-mono-md ${
                    expiryCheck.expired ? 'border-error bg-error-container/30' : 'border-outline'
                  }`}
                />
              </label>
            </div>

            <div className="p-3 rounded-md bg-primary-container text-on-primary-container border border-primary-border flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-primary" aria-hidden="true" />
              <span className="font-body text-body-sm">
                If any field is unreadable or damaged on your strip, leave it blank or consult your pharmacist.
              </span>
            </div>

            <div className="flex justify-end pt-gutter-sm border-t border-outline-subtle">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-gutter-xl py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shadow-sm transition-colors"
              >
                <span>Continue to Verification</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </PatientLayout>
  );
}
