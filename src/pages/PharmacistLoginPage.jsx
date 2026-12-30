import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, AlertCircle } from 'lucide-react';
import { MedVerifyLogo } from '../components/MedVerifyLogo';
import { useMedVerify } from '../context/MedVerifyContext';
import { medverifyApi } from '../services/api';

export default function PharmacistLoginPage() {
  const navigate = useNavigate();
  const { setActiveUserRole, setPharmacist, showToast } = useMedVerify();
  const [email, setEmail] = useState('ananya.sharma@medverify.org');
  const [license, setLicense] = useState('KSPC-48291');
  const [password, setPassword] = useState('Clinical@2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your pharmacist registration ID or email.');
      return;
    }
    if (!license.trim() || license.trim().length < 4) {
      setError('Please enter a valid state pharmacy council license number.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await medverifyApi.loginPharmacist({ email, license, password });
      setPharmacist((prev) => ({ ...prev, email: email.trim(), license: license.trim().toUpperCase() }));
      setActiveUserRole('pharmacist');
      showToast('Signed in to Pharmacist Clinical Portal.', 'success');
      navigate('/pharmacist');
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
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
            <span className="font-title text-title-md text-on-surface">MedVerify Clinical</span>
          </Link>
          <Link to="/login" className="font-label text-label-md text-primary hover:underline">
            Switch to Patient Login
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-md py-section">
        <div className="w-full max-w-md bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg md:p-gutter-xl shadow-md flex flex-col gap-gutter-lg">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm mb-gutter-sm">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Authorized Pharmacist Portal</span>
            </span>
            <h1 className="font-headline text-headline-md text-on-surface">Pharmacist Sign In</h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Review flagged medicine mismatches and confirm unclear prescriptions.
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
              <span className="font-label text-label-md text-on-surface">
                Pharmacist Registration ID or Email
              </span>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-body text-body-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">License Number</span>
              <input
                type="text"
                required
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-mono text-mono-md"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-body text-body-md"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-md bg-secondary-dark text-on-secondary-dark hover:opacity-95 disabled:opacity-60 font-label text-label-lg transition-opacity shadow-sm"
            >
              {loading ? 'Signing in...' : 'Access Pharmacist Portal'}
            </button>
          </form>

          <div className="p-3 rounded-md bg-primary-container text-on-primary-container border border-primary-border flex items-start gap-2">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-primary" aria-hidden="true" />
            <span className="font-body text-body-sm">
              Only verified, licensed pharmacists may access patient verification requests.
            </span>
          </div>
        </div>
      </main>

      <footer className="py-gutter-md text-center text-on-surface-muted font-body text-body-sm">
        MedVerify Clinical Verification System
      </footer>
    </div>
  );
}
