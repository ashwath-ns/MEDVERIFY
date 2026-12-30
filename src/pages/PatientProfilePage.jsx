import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, CheckCircle2 } from 'lucide-react';
import { PatientLayout } from '../components/PatientLayout';
import { useMedVerify } from '../context/MedVerifyContext';
import { LANGUAGES } from '../i18n/translations';

export default function PatientProfilePage() {
  const { patient, updatePatientProfile, language, setLanguage, t } = useMedVerify();
  const [form, setForm] = useState({
    name: patient.name,
    phone: patient.phone,
    email: patient.email,
    reminderAlerts: patient.notifications?.reminderAlerts ?? true,
    pharmacistUpdates: patient.notifications?.pharmacistUpdates ?? true,
  });
  const [selectedLang, setSelectedLang] = useState(language);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updatePatientProfile({
      name: form.name.trim() || patient.name,
      phone: form.phone.trim(),
      email: form.email.trim(),
      notifications: {
        ...patient.notifications,
        reminderAlerts: form.reminderAlerts,
        pharmacistUpdates: form.pharmacistUpdates,
      },
    });
    if (selectedLang !== language) {
      setLanguage(selectedLang);
    }
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3500);
  };

  return (
    <PatientLayout>
      <div className="max-w-4xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Patient Profile &amp; Settings
          </h1>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-md border border-outline-subtle bg-surface-card text-on-surface-muted hover:text-error-dark hover:border-error-border font-label text-label-md transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{t.nav.logout}</span>
          </Link>
        </div>

        {savedBanner && (
          <div
            role="status"
            className="p-gutter-md rounded-lg bg-success-container text-on-success-container border border-success-border flex items-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="font-body text-body-md">Profile and language preferences saved.</span>
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg"
        >
          <div className="flex items-center gap-gutter-md pb-gutter-md border-b border-outline-subtle">
            <img
              src={patient.avatar}
              alt={patient.name}
              className="w-16 h-16 rounded-full object-cover border border-outline-subtle"
            />
            <div>
              <h2 className="font-title text-title-lg text-on-surface">{patient.name}</h2>
              <p className="font-body text-body-sm text-on-surface-muted">
                Patient ID: {patient.id} • Age {patient.age}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Full name</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="px-gutter-md py-3 rounded-md border border-outline bg-surface-card font-body text-body-md focus:border-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Phone number</span>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                className="px-gutter-md py-3 rounded-md border border-outline bg-surface-card font-mono text-mono-md focus:border-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Email address</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="px-gutter-md py-3 rounded-md border border-outline bg-surface-card font-body text-body-md focus:border-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Preferred language</span>
              <select
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                className="px-gutter-md py-3 rounded-md border border-outline bg-surface-card font-body text-body-md focus:border-primary"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.display}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-subtle">
            <h3 className="font-title text-title-md text-on-surface">Notification Preferences</h3>
            <label className="flex items-center justify-between p-3 rounded-md bg-surface border border-outline-subtle cursor-pointer">
              <span className="font-body text-body-md text-on-surface">
                Medicine reminder alerts (Voice + Push)
              </span>
              <input
                type="checkbox"
                checked={form.reminderAlerts}
                onChange={(e) => setForm((f) => ({ ...f, reminderAlerts: e.target.checked }))}
                className="w-5 h-5 text-primary rounded border-outline focus:ring-primary"
              />
            </label>
            <label className="flex items-center justify-between p-3 rounded-md bg-surface border border-outline-subtle cursor-pointer">
              <span className="font-body text-body-md text-on-surface">
                Pharmacist review status updates
              </span>
              <input
                type="checkbox"
                checked={form.pharmacistUpdates}
                onChange={(e) => setForm((f) => ({ ...f, pharmacistUpdates: e.target.checked }))}
                className="w-5 h-5 text-primary rounded border-outline focus:ring-primary"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm">
            <Link to="/history" className="text-primary font-label text-label-md hover:underline">
              Manage Prescription History
            </Link>
            <button
              type="submit"
              className="px-gutter-xl py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shadow-sm transition-colors"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </PatientLayout>
  );
}
