import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Bell, Menu, X } from 'lucide-react';
import { MedVerifyLogo } from './MedVerifyLogo';
import { useMedVerify } from '../context/MedVerifyContext';
import { LANGUAGES } from '../i18n/translations';

export function PatientLayout({ children, activeNav }) {
  const { language, setLanguage, patient, t, pharmacistRequests } = useMedVerify();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const pendingAlerts = pharmacistRequests.filter((r) => r.status === 'Pending').length || 1;

  const navItems = [
    { key: 'dashboard', label: t.nav.dashboard, to: '/dashboard' },
    { key: 'scan', label: t.nav.scan, to: '/scan-prescription' },
    { key: 'verify', label: t.nav.verify, to: '/verify' },
    { key: 'reminders', label: t.nav.reminders, to: '/reminders' },
    { key: 'voice', label: t.nav.voiceAssistant, to: '/voice-assistant' },
    { key: 'history', label: t.nav.history, to: '/history' },
  ];

  const isActiveItem = (item) => {
    if (activeNav) return activeNav === item.key;
    if (item.key === 'scan') {
      return ['/scan-prescription', '/prescription-results', '/scan-medicine', '/medicine-results'].includes(
        location.pathname
      );
    }
    if (item.key === 'verify') {
      return ['/verify', '/explain', '/medicine-info'].includes(location.pathname);
    }
    return location.pathname === item.to;
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="sticky top-0 z-30 bg-surface-card border-b border-outline-subtle">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-lg min-w-0">
            <Link to="/dashboard" className="flex items-center gap-gutter-sm shrink-0">
              <MedVerifyLogo size={34} showBadge={false} />
              <span className="font-title text-title-md text-on-surface">MedVerify</span>
            </Link>

            <nav className="hidden lg:flex items-center gap-1" aria-label="Patient Navigation">
              {navItems.map((item) => {
                const active = isActiveItem(item);
                return (
                  <NavLink
                    key={item.key}
                    to={item.to}
                    className={`px-3 py-2 rounded-md font-label text-label-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-primary-container text-primary'
                        : 'text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface'
                    }`}
                  >
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <label htmlFor="patient-header-lang" className="sr-only">
              Language
            </label>
            <select
              id="patient-header-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="hidden sm:block px-3 py-1.5 rounded-md border border-outline-subtle bg-surface text-on-surface font-label text-label-sm focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.display}
                </option>
              ))}
            </select>

            <Link
              to="/medicine-info"
              aria-label="Notifications and Safety Alerts"
              className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors ${
                location.pathname === '/medicine-info'
                  ? 'bg-primary-container border-primary-border text-primary'
                  : 'bg-surface border-outline-subtle text-on-surface-muted hover:text-primary'
              }`}
            >
              <Bell className="w-5 h-5" aria-hidden="true" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-error text-white font-label text-[11px] font-semibold flex items-center justify-center">
                {pendingAlerts}
              </span>
            </Link>

            <Link
              to="/profile"
              className={`hidden sm:flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full transition-colors ${
                location.pathname === '/profile' ? 'bg-primary-container' : 'hover:bg-surface-subtle'
              }`}
            >
              <img
                src={patient.avatar}
                alt={patient.name}
                className={`w-8 h-8 rounded-full object-cover border ${
                  location.pathname === '/profile' ? 'border-primary' : 'border-outline-subtle'
                }`}
              />
              <span
                className={`font-label text-label-md hidden md:inline ${
                  location.pathname === '/profile' ? 'text-primary' : 'text-on-surface'
                }`}
              >
                {patient.name}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-outline-subtle bg-surface text-on-surface"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Responsive mobile drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-outline-subtle bg-surface-card px-gutter-md py-gutter-md flex flex-col gap-2">
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="sm:hidden mb-2 w-full px-3 py-2 rounded-md border border-outline-subtle bg-surface text-on-surface font-label text-label-md"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.display}
                </option>
              ))}
            </select>
            {navItems.map((item) => {
              const active = isActiveItem(item);
              return (
                <Link
                  key={item.key}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2.5 rounded-md font-label text-label-lg ${
                    active ? 'bg-primary-container text-primary' : 'text-on-surface-muted hover:bg-surface-subtle'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-md border-t border-outline-subtle mt-1 pt-3 text-on-surface font-label text-label-md"
            >
              <img src={patient.avatar} alt={patient.name} className="w-7 h-7 rounded-full object-cover" />
              <span>{patient.name} ({t.nav.profile})</span>
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
