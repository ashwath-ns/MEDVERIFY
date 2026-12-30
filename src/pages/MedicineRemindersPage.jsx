import React, { useState } from 'react';
import { Plus, BellRing, Check, X as XIcon, Pencil, Trash2 } from 'lucide-react';
import { PatientLayout } from '../components/PatientLayout';
import { Modal } from '../components/Modal';
import { useMedVerify } from '../context/MedVerifyContext';

const WEEK_DAYS = [
  { day: 'Mon', num: '28', iso: '2026-12-28' },
  { day: 'Tue', num: '29', iso: '2026-12-29' },
  { day: 'Wed', num: '30', iso: '2026-12-30' },
  { day: 'Thu', num: '31', iso: '2026-12-31' },
  { day: 'Fri', num: '01', iso: '2027-01-01' },
  { day: 'Sat', num: '02', iso: '2027-01-02' },
  { day: 'Sun', num: '03', iso: '2027-01-03' },
];

export default function MedicineRemindersPage() {
  const { reminders, addReminder, updateReminder, deleteReminder, showToast } = useMedVerify();
  const [selectedDay, setSelectedDay] = useState('2026-12-30');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    medicineName: 'Metformin',
    strength: '500 mg',
    dosageForm: 'Tablet',
    time: '08:00',
    date: '2026-12-30',
    instructions: 'Once after breakfast (Confirmed Rx)',
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({
      medicineName: 'Metformin',
      strength: '500 mg',
      dosageForm: 'Tablet',
      time: '08:00',
      date: selectedDay,
      instructions: 'Once after breakfast (Confirmed Rx)',
    });
    setModalOpen(true);
  };

  const openEdit = (rem) => {
    setEditingId(rem.id);
    setForm({
      medicineName: rem.medicineName,
      strength: rem.strength,
      dosageForm: rem.dosageForm || 'Tablet',
      time: rem.time,
      date: rem.date,
      instructions: rem.instructions,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.medicineName.trim()) {
      showToast('Please enter a medicine name.', 'error');
      return;
    }
    if (editingId) {
      updateReminder(editingId, form);
    } else {
      addReminder({ ...form, source: 'Confirmed Prescription' });
    }
    setModalOpen(false);
  };

  const requestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast('Browser notifications are not supported on this device.', 'warning');
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      new Notification('MedVerify Reminder Active', {
        body: 'You will receive timely alerts for your confirmed medicine schedule.',
      });
      showToast('Browser reminder notifications enabled!', 'success');
    } else {
      showToast('Notification permission was declined.', 'info');
    }
  };

  const todayReminders = reminders.filter((r) => r.status !== 'Upcoming');
  const upcomingReminders = reminders.filter((r) => r.status === 'Upcoming');

  const statusBadgeClass = (status) => {
    if (status === 'Taken') return 'bg-success-container text-on-success-container border border-success-border';
    if (status === 'Missed') return 'bg-error-container text-on-error-container border border-error-border';
    if (status === 'Upcoming') return 'bg-surface-subtle text-on-surface-muted';
    return 'bg-primary-container text-on-primary-container';
  };

  return (
    <PatientLayout activeNav="reminders">
      <div className="max-w-6xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Medicine Reminders
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Schedules are created strictly from your confirmed prescriptions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm self-start">
            <button
              type="button"
              onClick={requestNotifications}
              className="inline-flex items-center gap-2 px-gutter-md py-3 rounded-md border border-outline-subtle bg-surface-card text-on-surface hover:border-primary font-label text-label-md transition-colors"
            >
              <BellRing className="w-4 h-4 text-primary" aria-hidden="true" />
              <span>Enable Alerts</span>
            </button>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shadow-sm transition-colors"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
              <span>Add Reminder</span>
            </button>
          </div>
        </div>

        {/* Calendar Week Strip */}
        <section className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-md shadow-sm">
          <div className="grid grid-cols-7 gap-gutter-sm text-center">
            {WEEK_DAYS.map((d) => {
              const active = d.iso === selectedDay;
              return (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setSelectedDay(d.iso)}
                  className={`p-2 rounded-md transition-colors ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface hover:bg-surface-subtle'
                  }`}
                >
                  <p className="font-label text-label-sm">{d.day}</p>
                  <p className="font-title text-title-md tabular-nums">{d.num}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Timeline & Upcoming */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-start">
          <div className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-on-surface">
              Today&apos;s Timeline ({selectedDay})
            </h2>

            {todayReminders.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-muted py-6 text-center">
                No reminders scheduled yet. Click &ldquo;Add Reminder&rdquo; to create one.
              </p>
            ) : (
              todayReminders.map((rem) => (
                <div
                  key={rem.id}
                  className={`p-gutter-md rounded-lg border flex flex-col gap-gutter-sm ${
                    rem.status === 'Taken'
                      ? 'bg-success-container/50 border-success-border'
                      : rem.status === 'Missed'
                        ? 'bg-error-container/40 border-error-border'
                        : 'bg-surface border-outline-subtle'
                  }`}
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div>
                      <p className="font-title text-title-md text-on-surface">
                        {rem.medicineName} {rem.strength} {rem.dosageForm}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                        {rem.displayTime} • {rem.instructions}
                      </p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full font-label text-label-sm shrink-0 ${statusBadgeClass(rem.status)}`}>
                      {rem.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-gutter-sm pt-2 border-t border-outline-subtle">
                    <button
                      type="button"
                      onClick={() => updateReminder(rem.id, { status: 'Taken' })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-success-dark text-on-success-dark font-label text-label-sm hover:opacity-95"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mark as Taken</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReminder(rem.id, { status: 'Missed' })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-error-container text-on-error-container border border-error-border font-label text-label-sm hover:opacity-90"
                    >
                      <XIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mark as Missed</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(rem)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-on-surface-muted hover:bg-surface-subtle font-label text-label-sm"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteReminder(rem.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-error-dark hover:bg-error-container font-label text-label-sm"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-on-surface">Upcoming Reminders</h2>
            {upcomingReminders.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-muted py-4">
                All upcoming reminders are listed in today&apos;s timeline.
              </p>
            ) : (
              upcomingReminders.map((rem) => (
                <div
                  key={rem.id}
                  className="p-gutter-md rounded-lg bg-surface border border-outline-subtle flex flex-wrap items-center justify-between gap-gutter-sm"
                >
                  <div>
                    <p className="font-title text-title-md text-on-surface">
                      {rem.medicineName} {rem.strength} {rem.dosageForm}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                      {rem.displayTime} • {rem.instructions}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-surface-subtle text-on-surface-muted font-label text-label-sm">
                      {rem.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateReminder(rem.id, { status: 'Scheduled' })}
                      className="px-2.5 py-1 rounded-md border border-outline-subtle bg-surface-card text-primary font-label text-label-sm hover:border-primary"
                    >
                      Move to Today
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Medicine Reminder' : 'Add Confirmed Reminder'}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Quick fill from confirmed prescription</span>
            <select
              onChange={(e) => {
                const v = e.target.value;
                if (v === 'metformin') {
                  setForm((f) => ({
                    ...f,
                    medicineName: 'Metformin',
                    strength: '500 mg',
                    instructions: 'Twice daily after meals (Confirmed Rx)',
                  }));
                } else if (v === 'atorvastatin') {
                  setForm((f) => ({
                    ...f,
                    medicineName: 'Atorvastatin',
                    strength: '10 mg',
                    instructions: 'Once at bedtime (Confirmed Rx)',
                  }));
                }
              }}
              defaultValue=""
              className="w-full px-3 py-2.5 rounded-md border border-outline bg-surface-card font-body text-body-md"
            >
              <option value="">Choose preset or enter manually below</option>
              <option value="metformin">Dr. Kulkarni — Metformin 500 mg (Twice daily)</option>
              <option value="atorvastatin">Dr. Kulkarni — Atorvastatin 10 mg (Bedtime)</option>
            </select>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Medicine name</span>
              <input
                type="text"
                required
                value={form.medicineName}
                onChange={(e) => setForm((f) => ({ ...f, medicineName: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-md border border-outline bg-surface-card font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Strength</span>
              <input
                type="text"
                value={form.strength}
                onChange={(e) => setForm((f) => ({ ...f, strength: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-md border border-outline bg-surface-card font-mono text-mono-md"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Reminder time</span>
              <input
                type="time"
                value={form.time}
                onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-md border border-outline bg-surface-card font-mono text-mono-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface">Start date</span>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-md border border-outline bg-surface-card font-mono text-mono-md"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Instructions</span>
            <input
              type="text"
              value={form.instructions}
              onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-md border border-outline bg-surface-card font-body text-body-md"
            />
          </label>

          <button
            type="submit"
            className="w-full py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors"
          >
            {editingId ? 'Update Reminder' : 'Save Reminder'}
          </button>
        </form>
      </Modal>
    </PatientLayout>
  );
}
