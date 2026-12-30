import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Clock,
  ListChecks,
  CheckCircle2,
  History,
  User,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { MedVerifyLogo } from './MedVerifyLogo';
import { useMedVerify } from '../context/MedVerifyContext';

export function PharmacistLayout({ title, headerRight, headerLeft, children }) {
  const { pharmacist, pharmacistRequests } = useMedVerify();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  const firstPending = pharmacistRequests.find((r) => r.status === 'Pending') || pharmacistRequests[0];

  const navItems = [
    { key: 'dashboard', label: 'Dashboard', to: '/pharmacist', icon: LayoutDashboard },
    {
      key: 'pending',
      label: 'Pending Reviews',
      to: `/pharmacist/reviews/${firstPending?.id || 'MV-REQ-904'}`,
      icon: Clock,
    },
    { key: 'requests', label: 'All Requests', to: '/pharmacist#requests', icon: ListChecks },
    { key: 'completed', label: 'Completed Reviews', to: '/pharmacist/history', icon: CheckCircle2 },
    { key: 'history', label: 'Patient History', to: '/pharmacist/history', icon: History },
    { key: 'profile', label: 'Profile', to: '/pharmacist?tab=profile', icon: User },
    { key: 'settings', label: 'Settings', to: '/pharmacist?tab=settings', icon: Settings },
  ];

  const isActive = (item) => {
    if (item.key === 'dashboard') return location.pathname === '/pharmacist' && !location.search && !location.hash;
    if (item.key === 'pending') return location.pathname.startsWith('/pharmacist/reviews/');
    if (item.key === 'requests') return location.pathname === '/pharmacist' && location.hash === '#requests';
    if (item.key === 'completed') return location.pathname === '/pharmacist/history';
    if (item.key === 'profile') return location.search === '?tab=profile';
    if (item.key === 'settings') return location.search === '?tab=settings';
    return false;
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full p-gutter-md">
      <div className="flex flex-col gap-gutter-lg">
        <Link to="/pharmacist" onClick={() => setDrawerOpen(false)} className="flex items-center gap-gutter-sm px-2 pt-2">
          <MedVerifyLogo size={32} showBadge={false} />
          <div>
            <span className="font-title text-title-md text-on-surface block leading-tight">MedVerify</span>
            <span className="font-label text-label-sm text-secondary-dark">Pharmacist Portal</span>
          </div>
        </Link>

        <nav className="flex flex-col gap-1" aria-label="Pharmacist Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.key}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md font-label text-label-md transition-colors ${
                  active
                    ? 'bg-primary-container text-primary'
                    : 'text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-gutter-md border-t border-outline-subtle flex flex-col gap-gutter-sm">
        <div className="flex items-center gap-2.5 px-2">
          <img
            src={pharmacist.avatar}
            alt={pharmacist.name}
            className="w-9 h-9 rounded-full object-cover border border-outline-subtle"
          />
          <div className="min-w-0">
            <p className="font-label text-label-md text-on-surface truncate">{pharmacist.name}</p>
            <p className="font-mono text-label-sm text-on-surface-muted">{pharmacist.license}</p>
          </div>
        </div>
        <Link
          to="/pharmacist/login"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-2 px-3 py-2 rounded-md text-error-dark hover:bg-error-container font-label text-label-md transition-colors"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Logout</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 bg-surface-card border-r border-outline-subtle sticky top-0 h-screen flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="w-64 max-w-[80vw] bg-surface-card border-r border-outline-subtle h-full shadow-xl relative">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close sidebar"
              className="absolute top-3 right-3 p-1.5 rounded-md text-on-surface-muted hover:bg-surface-subtle"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </div>
          <div className="flex-1 bg-on-surface/40" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-surface-card border-b border-outline-subtle h-16 px-gutter-md md:px-gutter-lg flex items-center justify-between gap-gutter-sm sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open sidebar"
              className="md:hidden p-2 rounded-md border border-outline-subtle text-on-surface"
            >
              <Menu className="w-5 h-5" />
            </button>
            {headerLeft}
            <h1 className="font-title text-title-lg text-on-surface truncate">{title}</h1>
          </div>
          <div className="shrink-0">
            {headerRight || (
              <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                Authorized Clinical Portal
              </span>
            )}
          </div>
        </header>

        <main className="flex-1 p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-lg">{children}</main>
      </div>
    </div>
  );
}
