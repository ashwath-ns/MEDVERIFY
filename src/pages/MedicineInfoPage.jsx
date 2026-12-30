import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  CalendarX,
  AlertTriangle,
  HelpCircle,
  FileWarning,
  Languages,
} from 'lucide-react';
import { PatientLayout } from '../components/PatientLayout';
import { useMedVerify } from '../context/MedVerifyContext';

export default function MedicineInfoPage() {
  const { scannedMedicine, prescription, verificationResult, t } = useMedVerify();
  const rxMed = prescription?.medicines?.[0] || { medicineName: 'Paracetamol', strength: '500 mg' };

  return (
    <PatientLayout activeNav="verify">
      <div className="max-w-6xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Medicine Information &amp; Safety Alerts
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Verified reference details and active safety alerts for your scanned medicine.
            </p>
          </div>
          <Link
            to="/explain"
            className="inline-flex items-center gap-2 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md self-start"
          >
            <Languages className="w-4 h-4" aria-hidden="true" />
            <span>Explain in My Language</span>
          </Link>
        </div>

        {/* Reference Details Card */}
        <section className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          <div className="md:col-span-2 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-subtle pb-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {scannedMedicine?.medicineName || 'Paracetamol'} (Acetaminophen)
                </h2>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Generic Name: {scannedMedicine?.medicineName || 'Paracetamol'} • Analgesic / Antipyretic
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                Reference Info
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
              <div>
                <p className="font-label text-label-sm text-on-surface-muted">Strength</p>
                <p className="font-mono text-mono-md text-on-surface">
                  {scannedMedicine?.strength || '650 mg'}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-on-surface-muted">Dosage Form</p>
                <p className="font-title text-title-md text-on-surface">
                  {scannedMedicine?.dosageForm || 'Tablet'}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-on-surface-muted">Manufacturer</p>
                <p className="font-body text-body-md text-on-surface">
                  {scannedMedicine?.manufacturer || 'Apex Lifesciences'}
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-on-surface-muted">Expiry Date</p>
                <p
                  className={`font-mono text-mono-md ${
                    verificationResult.expiryStatus?.expired ? 'text-error-dark font-semibold' : 'text-on-surface'
                  }`}
                >
                  {scannedMedicine?.expiryDate || '08/2028'}
                </p>
              </div>
            </div>

            <p className="font-body text-body-md text-on-surface-muted">
              Used for mild-to-moderate pain relief and fever reduction. Avoid exceeding the prescribed daily limit
              or combining with other paracetamol-containing medicines.
            </p>
          </div>

          <div className="p-gutter-md rounded-lg bg-primary-container border border-primary-border flex flex-col justify-center gap-gutter-sm">
            <div className="flex items-center gap-2 text-primary">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
              <h3 className="font-title text-title-md">Authenticity Disclaimer</h3>
            </div>
            <p className="font-body text-body-sm text-on-primary-container">
              Package scanning alone cannot establish medicine authenticity or safety. Always purchase from licensed
              pharmacies and confirm with your pharmacist.
            </p>
          </div>
        </section>

        {/* 4 Required Safety Alert Cards */}
        <section>
          <h2 className="font-title text-title-lg text-on-surface mb-gutter-md">Safety Alert Types</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <div className="p-gutter-md rounded-lg bg-error-container border border-error-border flex items-start gap-gutter-sm">
              <CalendarX className="w-5 h-5 text-on-error-container shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-title text-title-md text-on-error-container">{t.warnings.expiredAlert}</p>
                <p className="font-body text-body-sm text-on-error-container">
                  {verificationResult.expiryStatus?.expired
                    ? `Active alert: Expiry date ${scannedMedicine?.expiryDate} has passed!`
                    : 'Do not consume medicine past its printed expiry date. Replace with a fresh pack from your pharmacy.'}
                </p>
              </div>
            </div>

            <div className="p-gutter-md rounded-lg bg-warning-container border border-warning-border flex items-start gap-gutter-sm">
              <AlertTriangle className="w-5 h-5 text-on-warning-container shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-title text-title-md text-on-warning-container">{t.warnings.strengthAlert}</p>
                <p className="font-body text-body-sm text-on-warning-container">
                  Active status: Prescription says {rxMed.strength} while scanned package says{' '}
                  {scannedMedicine?.strength}. Confirm with pharmacist.
                </p>
              </div>
            </div>

            <div className="p-gutter-md rounded-lg bg-surface-card border border-outline flex items-start gap-gutter-sm">
              <HelpCircle className="w-5 h-5 text-on-surface-muted shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-title text-title-md text-on-surface">{t.warnings.unavailableAlert}</p>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Reference data could not be matched automatically. Consult a pharmacist before taking.
                </p>
              </div>
            </div>

            <div className="p-gutter-md rounded-lg bg-primary-container border border-primary-border flex items-start gap-gutter-sm">
              <FileWarning className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-title text-title-md text-on-primary-container">{t.warnings.unclearRxAlert}</p>
                <p className="font-body text-body-sm text-on-primary-container">
                  Unclear handwriting was detected on the uploaded prescription. Pharmacist verification recommended.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PatientLayout>
  );
}
