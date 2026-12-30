import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Cpu,
  AlertTriangle,
  ScanLine,
  Pencil,
  UserCheck,
  ArrowRight,
  Plus,
  Trash2,
} from 'lucide-react';
import { PatientLayout } from '../components/PatientLayout';
import { useMedVerify } from '../context/MedVerifyContext';

export default function PrescriptionExtractionPage() {
  const navigate = useNavigate();
  const firstInputRef = useRef(null);
  const { prescription, setPrescription, createPharmacistReviewRequest, addHistoryRecord, showToast } =
    useMedVerify();

  const [medicines, setMedicines] = useState(
    prescription?.medicines?.length
      ? prescription.medicines
      : [
          {
            id: 'rx-med-1',
            medicineName: 'Paracetamol',
            strength: '500 mg',
            dosage: '1 Tablet',
            dosageForm: 'Tablet',
            frequency: 'Twice daily (1-0-1)',
            duration: '5 Days',
            instructions: 'After food (Unclear note — confirm)',
          },
        ]
  );
  const [editing, setEditing] = useState(true);

  const updateField = (idx, key, val) => {
    setMedicines((prev) => prev.map((m, i) => (i === idx ? { ...m, [key]: val } : m)));
  };

  const addMedicineRow = () => {
    setMedicines((prev) => [
      ...prev,
      {
        id: `rx-med-${Date.now()}`,
        medicineName: '',
        strength: '',
        dosage: '1 Tablet',
        dosageForm: 'Tablet',
        frequency: 'Once daily (1-0-0)',
        duration: '5 Days',
        instructions: '',
      },
    ]);
    setEditing(true);
  };

  const removeRow = (idx) => {
    if (medicines.length <= 1) return;
    setMedicines((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    const invalid = medicines.some((m) => !m.medicineName.trim() || !m.strength.trim());
    if (invalid) {
      showToast('Please enter medicine name and strength for every extracted item.', 'error');
      return;
    }
    setPrescription((prev) => ({
      ...prev,
      medicines: medicines.map((m) => ({ ...m, confirmed: true })),
    }));
    addHistoryRecord({
      id: `MV-RX-${Math.floor(880 + Math.random() * 99)}`,
      type: 'prescription',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      title: `${prescription?.clinic || 'Clinic'} Prescription (${medicines[0].medicineName})`,
      medicineName: medicines.map((m) => m.medicineName).join(', '),
      rxStrength: medicines.map((m) => m.strength).join(', '),
      packStrength: '—',
      clinic: prescription?.clinic || 'Clinic Prescription',
      aiStatus: 'match',
      reviewStatus: 'Confirmed',
      reviewer: 'Patient Confirmed',
      summary: `${medicines.length} medicine(s) extracted and confirmed.`,
      rxImage: prescription?.image || '/assets/sample-prescription.png',
      medImage: null,
    });
    showToast('Prescription details confirmed! Proceed to scan your medicine.', 'success');
    navigate('/scan-medicine');
  };

  const handleSendToPharmacist = () => {
    setPrescription((prev) => ({ ...prev, medicines }));
    const req = createPharmacistReviewRequest('Patient requested pharmacist confirmation for unclear handwriting.');
    navigate(`/pharmacist/reviews/${req.id}`);
  };

  return (
    <PatientLayout activeNav="scan">
      <div className="max-w-6xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Prescription Extraction Results
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Review and confirm the AI-extracted details below before scanning your medicine package.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm self-start shrink-0">
            <Cpu className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>AI-Extracted (Requires Confirmation)</span>
          </span>
        </div>

        {/* Unclear Handwriting Warning */}
        {prescription?.unclearNote && (
          <div
            role="alert"
            className="p-gutter-md rounded-lg bg-warning-container text-on-warning-container border border-warning-border flex items-start gap-gutter-sm"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="font-title text-title-md">Unclear Handwriting Notice</p>
              <p className="font-body text-body-md">
                We couldn&apos;t confidently read some information (additional notes). Please confirm it with your
                pharmacist or doctor.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Scanned Image Reference */}
          <div className="lg:col-span-4 bg-surface-card rounded-xl border border-outline-subtle p-gutter-md shadow-sm flex flex-col gap-gutter-sm">
            <p className="font-label text-label-md text-on-surface-muted">Scanned Prescription Image</p>
            <img
              src={prescription?.image || '/assets/sample-prescription.png'}
              alt="Scanned doctor prescription"
              className="w-full h-80 object-cover rounded-lg border border-outline-subtle"
            />
            <Link
              to="/scan-prescription"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md border border-outline-subtle bg-surface text-on-surface hover:border-primary font-label text-label-md transition-colors"
            >
              <ScanLine className="w-4 h-4" aria-hidden="true" />
              <span>Scan Another Prescription</span>
            </Link>
          </div>

          {/* Editable Form */}
          <form
            onSubmit={handleConfirm}
            className="lg:col-span-8 bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-lg"
          >
            {medicines.map((med, idx) => (
              <div
                key={med.id || idx}
                className={`flex flex-col gap-gutter-md ${idx > 0 ? 'pt-gutter-lg border-t border-outline-subtle' : ''}`}
              >
                <div className="flex items-center justify-between pb-gutter-sm border-b border-outline-subtle">
                  <h2 className="font-title text-title-lg text-on-surface">
                    Extracted Medicine #{idx + 1}
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(true);
                        firstInputRef.current?.focus();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface border border-outline-subtle text-primary font-label text-label-sm hover:border-primary transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{editing ? 'Editing Enabled' : 'Edit Details'}</span>
                    </button>
                    {medicines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRow(idx)}
                        aria-label={`Remove medicine ${idx + 1}`}
                        className="p-1.5 rounded-md text-error-dark hover:bg-error-container"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">Medicine name</span>
                    <input
                      ref={idx === 0 ? firstInputRef : undefined}
                      type="text"
                      required
                      value={med.medicineName}
                      onChange={(e) => updateField(idx, 'medicineName', e.target.value)}
                      className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-body text-body-md"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">Strength</span>
                    <input
                      type="text"
                      required
                      value={med.strength}
                      onChange={(e) => updateField(idx, 'strength', e.target.value)}
                      placeholder="e.g., 500 mg"
                      className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-mono text-mono-md"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">Dosage</span>
                    <input
                      type="text"
                      value={med.dosage}
                      onChange={(e) => updateField(idx, 'dosage', e.target.value)}
                      className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-body text-body-md"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">Frequency</span>
                    <input
                      type="text"
                      value={med.frequency}
                      onChange={(e) => updateField(idx, 'frequency', e.target.value)}
                      className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-body text-body-md"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">Duration</span>
                    <input
                      type="text"
                      value={med.duration}
                      onChange={(e) => updateField(idx, 'duration', e.target.value)}
                      className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-body text-body-md"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface">Additional instructions</span>
                    <input
                      type="text"
                      value={med.instructions}
                      onChange={(e) => updateField(idx, 'instructions', e.target.value)}
                      className={`w-full px-gutter-md py-3 rounded-md text-on-surface border focus:border-primary font-body text-body-md ${
                        String(med.instructions).toLowerCase().includes('unclear')
                          ? 'bg-warning-container/40 border-warning'
                          : 'bg-surface-card border-outline'
                      }`}
                    />
                  </label>
                </div>
              </div>
            ))}

            <div>
              <button
                type="button"
                onClick={addMedicineRow}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-dashed border-primary text-primary hover:bg-primary-container/40 font-label text-label-md transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Another Medicine</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-outline-subtle">
              <button
                type="button"
                onClick={handleSendToPharmacist}
                className="inline-flex items-center gap-1.5 text-primary font-label text-label-md hover:underline"
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>Send unclear note to pharmacist</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shadow-sm transition-colors"
              >
                <span>Confirm Extracted Details &amp; Scan Medicine</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </PatientLayout>
  );
}
