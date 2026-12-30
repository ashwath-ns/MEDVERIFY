import React from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Mic,
  FileScan,
  PackageSearch,
  ShieldAlert,
  AlarmClock,
  Pill,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
} from 'lucide-react';
import { PatientLayout } from '../components/PatientLayout';
import { useMedVerify } from '../context/MedVerifyContext';

export default function PatientDashboardPage() {
  const { patient, t, history, reminders, language } = useMedVerify();

  const recentVerifications = history.filter((h) => h.type === 'verification').slice(0, 2);
  const upcomingReminder = reminders.find((r) => r.status !== 'Taken') || reminders[0];
  const recentRx = history.find((h) => h.type === 'prescription') || history[0];

  return (
    <PatientLayout activeNav="dashboard">
      <div className="max-w-7xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Welcome Banner */}
        <section className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {t.dashboard.hello}, {patient.name}!
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted">
              {t.dashboard.subtitle}{' '}
              {language === 'en' && (
                <span className="text-primary font-medium">(ನಿಮ್ಮ ಔಷಧಿ ಮಾಹಿತಿ, ಸರಳವಾಗಿ)</span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Link
              to="/scan-prescription"
              className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shadow-sm transition-colors"
            >
              <Camera className="w-5 h-5" aria-hidden="true" />
              <span>{t.dashboard.scanPrescription}</span>
            </Link>
            <Link
              to="/voice-assistant"
              className="inline-flex items-center gap-2 px-gutter-md py-3 rounded-md bg-secondary-container text-on-secondary-container border border-secondary/30 hover:opacity-90 font-label text-label-lg transition-opacity"
            >
              <Mic className="w-5 h-5 text-secondary-dark" aria-hidden="true" />
              <span>{t.dashboard.talkToMedVerify}</span>
            </Link>
          </div>
        </section>

        {/* 6 Main Feature Cards */}
        <section>
          <h2 className="font-headline text-headline-sm text-on-surface mb-gutter-md">
            {t.dashboard.quickActions}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            <Link
              to="/scan-prescription"
              className="group bg-surface-card rounded-lg border border-outline-subtle p-gutter-lg shadow-sm hover:border-primary hover:shadow-md transition-all flex flex-col gap-gutter-md h-full"
            >
              <div className="w-12 h-12 rounded-md bg-primary-container text-primary flex items-center justify-center">
                <FileScan className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary mb-1">
                  {t.dashboard.scanPrescription}
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">{t.dashboard.scanRxDesc}</p>
              </div>
            </Link>

            <Link
              to="/scan-medicine"
              className="group bg-surface-card rounded-lg border border-outline-subtle p-gutter-lg shadow-sm hover:border-primary hover:shadow-md transition-all flex flex-col gap-gutter-md h-full"
            >
              <div className="w-12 h-12 rounded-md bg-secondary-container text-secondary-dark flex items-center justify-center">
                <PackageSearch className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary mb-1">
                  {t.dashboard.scanMedTitle}
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">{t.dashboard.scanMedDesc}</p>
              </div>
            </Link>

            <Link
              to="/verify"
              className="group bg-surface-card rounded-lg border border-outline-subtle p-gutter-lg shadow-sm hover:border-primary hover:shadow-md transition-all flex flex-col gap-gutter-md h-full"
            >
              <div className="w-12 h-12 rounded-md bg-warning-container text-on-warning-container flex items-center justify-center">
                <ShieldAlert className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary mb-1">
                  {t.dashboard.verifyTitle}
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">{t.dashboard.verifyDesc}</p>
              </div>
            </Link>

            <Link
              to="/reminders"
              className="group bg-surface-card rounded-lg border border-outline-subtle p-gutter-lg shadow-sm hover:border-primary hover:shadow-md transition-all flex flex-col gap-gutter-md h-full"
            >
              <div className="w-12 h-12 rounded-md bg-success-container text-success-dark flex items-center justify-center">
                <AlarmClock className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary mb-1">
                  {t.dashboard.remindersTitle}
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">{t.dashboard.remindersDesc}</p>
              </div>
            </Link>

            <Link
              to="/medicine-info"
              className="group bg-surface-card rounded-lg border border-outline-subtle p-gutter-lg shadow-sm hover:border-primary hover:shadow-md transition-all flex flex-col gap-gutter-md h-full"
            >
              <div className="w-12 h-12 rounded-md bg-primary-container text-primary flex items-center justify-center">
                <Pill className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary mb-1">
                  {t.dashboard.infoTitle}
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">{t.dashboard.infoDesc}</p>
              </div>
            </Link>

            <Link
              to="/voice-assistant"
              className="group bg-surface-card rounded-lg border border-outline-subtle p-gutter-lg shadow-sm hover:border-primary hover:shadow-md transition-all flex flex-col gap-gutter-md h-full"
            >
              <div className="w-12 h-12 rounded-md bg-secondary-container text-secondary-dark flex items-center justify-center">
                <Mic className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary mb-1">
                  {t.dashboard.voiceTitle}
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">{t.dashboard.voiceDesc}</p>
              </div>
            </Link>
          </div>
        </section>

        {/* Activity & Reminders */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          <div className="bg-surface-card rounded-lg border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">{t.dashboard.recentReviews}</h2>
              <Link to="/history" className="font-label text-label-md text-primary hover:underline">
                {t.dashboard.viewAll}
              </Link>
            </div>

            {recentVerifications.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-muted py-4">
                No recent verifications yet. Scan a prescription to begin.
              </p>
            ) : (
              recentVerifications.map((item) => {
                const isMismatch = item.aiStatus === 'mismatch' && item.reviewStatus !== 'Confirmed Match';
                return (
                  <div
                    key={item.id}
                    className={`p-gutter-md rounded-md border flex items-start justify-between gap-gutter-md ${
                      isMismatch
                        ? 'bg-warning-container border-warning-border'
                        : 'bg-success-container border-success-border'
                    }`}
                  >
                    <div className="flex items-start gap-gutter-sm min-w-0">
                      {isMismatch ? (
                        <AlertTriangle
                          className="w-5 h-5 text-on-warning-container shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <CheckCircle2
                          className="w-5 h-5 text-success-dark shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`font-title text-title-md ${
                            isMismatch ? 'text-on-warning-container' : 'text-on-success-container'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p
                          className={`font-body text-body-sm ${
                            isMismatch ? 'text-on-warning-container' : 'text-on-success-container'
                          }`}
                        >
                          {item.summary}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={isMismatch ? '/verify' : '/explain'}
                      className={`px-3 py-1.5 rounded-md bg-surface-card text-on-surface font-label text-label-sm border shrink-0 hover:bg-surface ${
                        isMismatch ? 'border-warning-border' : 'border-success-border'
                      }`}
                    >
                      {isMismatch ? t.dashboard.inspect : t.dashboard.explain}
                    </Link>
                  </div>
                );
              })
            )}
          </div>

          <div className="bg-surface-card rounded-lg border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">{t.dashboard.upcomingReminders}</h2>
              <Link to="/reminders" className="font-label text-label-md text-primary hover:underline">
                {t.dashboard.manageSchedule}
              </Link>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {upcomingReminder && (
                <div className="p-gutter-md rounded-md bg-surface border border-outline-subtle flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <div className="w-10 h-10 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-on-surface truncate">
                        {upcomingReminder.medicineName} {upcomingReminder.strength}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                        Today, {upcomingReminder.displayTime} • {upcomingReminder.instructions}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0">
                    {upcomingReminder.status}
                  </span>
                </div>
              )}

              {recentRx && (
                <div className="p-gutter-md rounded-md bg-surface border border-outline-subtle flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <div className="w-10 h-10 rounded-md bg-secondary-container text-secondary-dark flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-on-surface truncate">{recentRx.title}</p>
                      <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                        {recentRx.date} • {recentRx.summary}
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/history"
                    className="px-3 py-1.5 rounded-md border border-outline-subtle bg-surface-card text-primary font-label text-label-sm hover:border-primary shrink-0"
                  >
                    {t.dashboard.view}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </PatientLayout>
  );
}
