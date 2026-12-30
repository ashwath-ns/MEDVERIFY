import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { MedVerifyLogo } from '../components/MedVerifyLogo';
import { useMedVerify } from '../context/MedVerifyContext';
import { LANGUAGES } from '../i18n/translations';
import { medverifyApi } from '../services/api';

export default function PatientRegistrationPage() {
  const navigate = useNavigate();
  const { language, setLanguage, setPatient, setActiveUserRole, showToast } = useMedVerify();
  const [name, setName] = useState('Ramesh Rao');
  const [contact, setContact] = useState('+91 98452 11234');
  const [selectedLang, setSelectedLang] = useState(language);
  const [role, setRole] = useState('patient');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!contact.trim()) {
      setError('Please provide a valid phone number or email address.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await medverifyApi.registerUser({ name, contact, language: selectedLang, role });
      setLanguage(selectedLang);
      if (role === 'patient') {
        setPatient((prev) => ({
          ...prev,
          name: name.trim(),
          ...(contact.includes('@') ? { email: contact.trim() } : { phone: contact.trim() }),
        }));
        setActiveUserRole('patient');
        showToast('Account created! Welcome to MedVerify.', 'success');
        navigate('/dashboard');
      } else {
        setActiveUserRole('pharmacist');
        showToast('Pharmacist account request created. Sign in to Clinical Portal.', 'success');
        navigate('/pharmacist/login');
      }
    } catch (err) {
      setError(err.message || 'Unable to register account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface">
      <header className="bg-surface-card border-b border-outline-subtle">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-gutter-sm">
            <MedVerifyLogo size={32} showBadge={false} />
            <span className="font-title text-title-md text-on-surface">MedVerify</span>
          </Link>
          <Link to="/login" className="font-label text-label-md text-primary hover:underline">
            Already registered? Login
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-md py-gutter-xl">
        <div className="w-full max-w-lg bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg md:p-gutter-xl shadow-md flex flex-col gap-gutter-lg">
          <div>
            <h1 className="font-headline text-headline-md text-on-surface">Create your MedVerify account</h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Set up your preferred language and role to get started.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-md bg-error-container border border-error-border text-on-error-container flex items-start gap-2 font-body text-body-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Full name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Email or phone number</span>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="e.g., +91 98452 11234"
                className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 font-body text-body-md"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Preferred language</span>
                <select
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value)}
                  className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-body text-body-md"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.display}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">User role</span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-body text-body-md"
                >
                  <option value="patient">Patient / Caregiver</option>
                  <option value="pharmacist">Licensed Pharmacist</option>
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Create password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
                className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 font-body text-body-md"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg transition-colors shadow-sm"
            >
              {loading ? 'Creating account...' : 'Create Account & Continue'}
            </button>
          </form>
        </div>
      </main>

      <footer className="py-gutter-md text-center text-on-surface-muted font-body text-body-sm">
        Protected healthcare data • Patient &amp; Pharmacist portals are strictly separated.
      </footer>
    </div>
  );
}
