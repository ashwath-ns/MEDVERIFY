import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Stethoscope, User, CheckCircle2, AlertCircle } from 'lucide-react';
import { MedVerifyLogo } from '../components/MedVerifyLogo';
import { useMedVerify } from '../context/MedVerifyContext';
import { medverifyApi } from '../services/api';

export default function PatientLoginPage({ initialView = 'login' }) {
  const navigate = useNavigate();
  const { setActiveUserRole, showToast } = useMedVerify();
  const [view, setView] = useState(initialView);
  const [identifier, setIdentifier] = useState('+91 98452 11234');
  const [password, setPassword] = useState('MedVerify@2026');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim()) {
      setError('Please enter your registered phone number or email address.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await medverifyApi.loginPatient({ identifier, password });
      setActiveUserRole('patient');
      showToast('Signed in to Patient Dashboard.', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim()) {
      setError('Please enter your phone number or email to receive a reset code.');
      return;
    }
    setCode('482910');
    setView('reset');
  };

  const handleReset = (e) => {
    e.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Please enter the 6-digit verification code.');
      return;
    }
    if (newPassword.trim().length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    showToast('Password updated successfully. Please sign in.', 'success');
    setPassword(newPassword);
    setView('login');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface">
      <header className="bg-surface-card border-b border-outline-subtle">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-gutter-sm">
            <MedVerifyLogo size={32} showBadge={false} />
            <span className="font-title text-title-md text-on-surface">MedVerify</span>
          </Link>
          <Link
            to="/pharmacist/login"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-secondary-container text-on-secondary-container font-label text-label-md hover:opacity-90 transition-opacity"
          >
            <Stethoscope className="w-4 h-4" aria-hidden="true" />
            <span>Pharmacist Login</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-md py-section">
        <div className="w-full max-w-md bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg md:p-gutter-xl shadow-md">
          {error && (
            <div
              role="alert"
              className="mb-gutter-md p-3 rounded-md bg-error-container border border-error-border text-on-error-container flex items-start gap-2 font-body text-body-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {view === 'login' && (
            <div className="flex flex-col gap-gutter-lg">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm mb-gutter-sm">
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Patient Portal</span>
                </span>
                <h1 className="font-headline text-headline-md text-on-surface">Welcome back</h1>
                <p className="font-body text-body-md text-on-surface-muted">
                  Sign in to view your prescriptions, reminders, and medicine checks.
                </p>
              </div>

              <form onSubmit={handleLogin} className="flex flex-col gap-gutter-md" noValidate>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Phone number or email</span>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter phone or email"
                    className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 font-body text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-on-surface">Password</span>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setView('forgot');
                      }}
                      className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 font-body text-body-md"
                  />
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg transition-colors shadow-sm"
                >
                  {loading ? 'Signing in...' : 'Sign In to Patient Dashboard'}
                </button>
              </form>

              <div className="pt-gutter-md border-t border-outline-subtle text-center">
                <p className="font-body text-body-md text-on-surface-muted">
                  New to MedVerify?{' '}
                  <Link to="/register" className="text-primary font-semibold hover:underline">
                    Create an account
                  </Link>
                </p>
              </div>
            </div>
          )}

          {view === 'forgot' && (
            <div className="flex flex-col gap-gutter-lg">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">Reset your password</h2>
                <p className="font-body text-body-md text-on-surface-muted">
                  Enter your registered phone number or email to receive a verification code.
                </p>
              </div>
              <form onSubmit={handleForgot} className="flex flex-col gap-gutter-md" noValidate>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Phone number or email</span>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary font-body text-body-md"
                  />
                </label>
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
                >
                  Send Verification Code
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setView('login');
                  }}
                  className="w-full py-2.5 rounded-md text-on-surface-muted hover:bg-surface-subtle font-label text-label-md"
                >
                  Back to Login
                </button>
              </form>
            </div>
          )}

          {view === 'reset' && (
            <div className="flex flex-col gap-gutter-lg">
              <div className="p-3 rounded-md bg-success-container text-on-success-container border border-success-border flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-body text-body-sm">
                  Demo verification code sent to {identifier}.
                </span>
              </div>
              <h2 className="font-headline text-headline-md text-on-surface">Set new password</h2>
              <form onSubmit={handleReset} className="flex flex-col gap-gutter-md" noValidate>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">6-digit code</span>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    maxLength={6}
                    className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline font-mono text-mono-md"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">New password</span>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline font-body text-body-md"
                  />
                </label>
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
                >
                  Save New Password
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      <footer className="py-gutter-md text-center text-on-surface-muted font-body text-body-sm">
        Your medical records are encrypted and private.
      </footer>
    </div>
  );
}
