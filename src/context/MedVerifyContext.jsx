import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getLanguageMeta, translations } from '../i18n/translations';
import { comparePrescriptionAndMedicine } from '../utils/comparisonEngine';

const STORAGE_KEY = 'medverify_state_v1';

const defaultPrescription = {
  id: 'rx-904',
  clinic: 'Dr. Kulkarni Clinic',
  date: '30 Dec 2026',
  image: '/assets/sample-prescription.png',
  unclearNote: true,
  medicines: [
    {
      id: 'rx-med-1',
      medicineName: 'Paracetamol',
      strength: '500 mg',
      dosage: '1 Tablet',
      dosageForm: 'Tablet',
      frequency: 'Twice daily (1-0-1)',
      duration: '5 Days',
      instructions: 'After food (Unclear note — confirm)',
      confirmed: true,
    },
  ],
};

const defaultScannedMedicine = {
  id: 'med-904',
  image: '/assets/sample-medicine.png',
  medicineName: 'Paracetamol',
  strength: '650 mg',
  dosageForm: 'Tablet',
  manufacturer: 'Apex Lifesciences Pvt. Ltd.',
  batchNumber: 'PCM-2409A',
  expiryDate: '08/2028',
  barcode: '8901234567890',
  scannedAt: '30 Dec 2026',
};

const defaultReminders = [
  {
    id: 'rem-1',
    medicineName: 'Metformin',
    strength: '500 mg',
    dosageForm: 'Tablet',
    time: '08:00',
    displayTime: '08:00 AM',
    instructions: 'Once after breakfast (Confirmed Rx)',
    date: '2026-12-30',
    status: 'Taken',
    source: 'Dr. Kulkarni Clinic',
  },
  {
    id: 'rem-2',
    medicineName: 'Metformin',
    strength: '500 mg',
    dosageForm: 'Tablet',
    time: '13:30',
    displayTime: '01:30 PM',
    instructions: 'Twice daily after meals (Confirmed Rx)',
    date: '2026-12-30',
    status: 'Scheduled',
    source: 'Dr. Kulkarni Clinic',
  },
  {
    id: 'rem-3',
    medicineName: 'Atorvastatin',
    strength: '10 mg',
    dosageForm: 'Tablet',
    time: '21:30',
    displayTime: '09:30 PM',
    instructions: 'Once at bedtime (Confirmed Rx)',
    date: '2026-12-30',
    status: 'Upcoming',
    source: 'Dr. Kulkarni Clinic',
  },
];

const defaultHistory = [
  {
    id: 'MV-REQ-904',
    type: 'verification',
    date: '30 Dec 2026',
    title: 'Paracetamol (Rx 500 mg vs Pack 650 mg)',
    medicineName: 'Paracetamol',
    rxStrength: '500 mg',
    packStrength: '650 mg',
    clinic: 'Dr. Kulkarni Clinic',
    aiStatus: 'mismatch',
    reviewStatus: 'Pending',
    reviewer: null,
    summary: 'Possible strength mismatch • Sent for Pharmacist Review (Pending)',
    rxImage: '/assets/sample-prescription.png',
    medImage: '/assets/sample-medicine.png',
  },
  {
    id: 'MV-REQ-881',
    type: 'verification',
    date: '28 Dec 2026',
    title: 'Metformin 500 mg Tablet',
    medicineName: 'Metformin',
    rxStrength: '500 mg',
    packStrength: '500 mg',
    clinic: 'Dr. Kulkarni Clinic',
    aiStatus: 'match',
    reviewStatus: 'Confirmed Match',
    reviewer: 'Dr. Ananya Sharma',
    summary: 'Pharmacist-Reviewed: Confirmed Match • 28 Dec 2026',
    rxImage: '/assets/sample-prescription.png',
    medImage: '/assets/sample-medicine.png',
  },
  {
    id: 'MV-RX-872',
    type: 'prescription',
    date: '28 Dec 2026',
    title: 'Dr. Kulkarni Clinic Prescription',
    medicineName: 'Metformin, Atorvastatin',
    rxStrength: '500 mg, 10 mg',
    packStrength: '—',
    clinic: 'Dr. Kulkarni Clinic',
    aiStatus: 'match',
    reviewStatus: 'Confirmed',
    reviewer: 'Patient Confirmed',
    summary: '2 medicines extracted and confirmed for reminders.',
    rxImage: '/assets/sample-prescription.png',
    medImage: null,
  },
  {
    id: 'MV-MED-860',
    type: 'scan',
    date: '27 Dec 2026',
    title: 'Atorvastatin 10 mg Strip Scan',
    medicineName: 'Atorvastatin',
    rxStrength: '10 mg',
    packStrength: '10 mg',
    clinic: 'Home Medicine Scan',
    aiStatus: 'match',
    reviewStatus: 'Verified',
    reviewer: 'AI Scan',
    summary: 'Batch ATR-109B • Exp 11/2027 • Apex Lifesciences',
    rxImage: null,
    medImage: '/assets/sample-medicine.png',
  },
];

const defaultPharmacistRequests = [
  {
    id: 'MV-REQ-904',
    patientName: 'Ramesh Rao',
    patientAge: 64,
    preferredLanguage: 'kn',
    medicineName: 'Paracetamol',
    rxStrength: '500 mg',
    packStrength: '650 mg',
    dosage: '1 Tablet, twice daily (5 days)',
    batchExpiry: 'PCM-2409A • Exp 08/2028',
    difference: 'Rx: 500 mg vs Pack: 650 mg',
    flag: 'AI Flag: Strength mismatch (Rx 500 mg vs Package 650 mg)',
    date: '30 Dec 2026',
    timestamp: '30 Dec 2026 • 09:20 AM',
    status: 'Pending',
    decision: 'mismatch',
    comments:
      'Confirmed strength mismatch: Doctor prescribed 500 mg Paracetamol, but the dispensed strip is 650 mg. Please return to your pharmacy to exchange for 500 mg tablets before taking.',
    rxImage: '/assets/sample-prescription.png',
    medImage: '/assets/sample-medicine.png',
    reviewedBy: null,
  },
  {
    id: 'MV-REQ-901',
    patientName: 'Lakshmi Devi',
    patientAge: 58,
    preferredLanguage: 'te',
    medicineName: 'Amoxicillin',
    rxStrength: '250 mg',
    packStrength: '250 mg',
    dosage: 'Unclear frequency (BD / TDS)',
    batchExpiry: 'AMX-884C • Exp 03/2027',
    difference: 'Handwriting unclear on frequency',
    flag: 'AI Flag: Low OCR confidence on prescription frequency note',
    date: '30 Dec 2026',
    timestamp: '30 Dec 2026 • 08:45 AM',
    status: 'Pending',
    decision: 'unable',
    comments: '',
    rxImage: '/assets/sample-prescription.png',
    medImage: '/assets/sample-medicine.png',
    reviewedBy: null,
  },
  {
    id: 'MV-REQ-881',
    patientName: 'Ramesh Rao',
    patientAge: 64,
    preferredLanguage: 'kn',
    medicineName: 'Metformin',
    rxStrength: '500 mg',
    packStrength: '500 mg',
    dosage: '1 Tablet, twice daily after food',
    batchExpiry: 'MET-2201D • Exp 09/2027',
    difference: 'No difference (500 mg match)',
    flag: 'Cleared for patient reminder schedule',
    date: '28 Dec 2026',
    timestamp: '28 Dec 2026 • 04:15 PM',
    status: 'Completed',
    decision: 'match',
    comments: 'Prescription and package details match. Cleared for patient reminder schedule.',
    rxImage: '/assets/sample-prescription.png',
    medImage: '/assets/sample-medicine.png',
    reviewedBy: 'Dr. Ananya Sharma',
  },
];

const defaultPatient = {
  id: 'MV-PAT-2048',
  name: 'Ramesh Rao',
  age: 64,
  phone: '+91 98452 11234',
  email: 'ramesh.rao@example.in',
  avatar: '/assets/avatar-ramesh.png',
  role: 'patient',
  notifications: {
    reminderAlerts: true,
    pharmacistUpdates: true,
    browserNotifications: false,
  },
};

const defaultPharmacist = {
  id: 'MV-PHARM-108',
  name: 'Dr. Ananya Sharma',
  license: 'KSPC-48291',
  email: 'ananya.sharma@medverify.org',
  avatar: '/assets/avatar-ananya.png',
  role: 'pharmacist',
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function formatTime12(time24) {
  if (!time24 || !time24.includes(':')) return time24 || '';
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const suffix = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${String(h).padStart(2, '0')}:${mStr} ${suffix}`;
}

const MedVerifyContext = createContext(null);

export function MedVerifyProvider({ children }) {
  const saved = useMemo(() => loadInitialState(), []);

  const [language, setLanguageState] = useState(saved?.language || 'kn');
  const [patient, setPatient] = useState(saved?.patient || defaultPatient);
  const [pharmacist, setPharmacist] = useState(saved?.pharmacist || defaultPharmacist);
  const [activeUserRole, setActiveUserRole] = useState(saved?.activeUserRole || 'patient');
  const [prescription, setPrescription] = useState(saved?.prescription || defaultPrescription);
  const [scannedMedicine, setScannedMedicine] = useState(saved?.scannedMedicine || defaultScannedMedicine);
  const [reminders, setReminders] = useState(saved?.reminders || defaultReminders);
  const [history, setHistory] = useState(saved?.history || defaultHistory);
  const [pharmacistRequests, setPharmacistRequests] = useState(
    saved?.pharmacistRequests || defaultPharmacistRequests
  );
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      const payload = {
        language,
        patient,
        pharmacist,
        activeUserRole,
        prescription,
        scannedMedicine,
        reminders,
        history,
        pharmacistRequests,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors (e.g. if user uploaded huge image dataURL)
    }
  }, [language, patient, pharmacist, activeUserRole, prescription, scannedMedicine, reminders, history, pharmacistRequests]);

  const showToast = useCallback((message, variant = 'success') => {
    setToast({ id: Date.now(), message, variant });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toast]);

  const setLanguage = useCallback(
    (code) => {
      const meta = getLanguageMeta(code);
      setLanguageState(meta.code);
      showToast(`Language changed to ${meta.display}`, 'info');
    },
    [showToast]
  );

  const t = useMemo(() => translations[language] || translations.en, [language]);
  const languageMeta = useMemo(() => getLanguageMeta(language), [language]);

  const primaryRxMedicine = prescription?.medicines?.[0] || null;
  const verificationResult = useMemo(
    () => comparePrescriptionAndMedicine(primaryRxMedicine, scannedMedicine),
    [primaryRxMedicine, scannedMedicine]
  );

  const updatePatientProfile = useCallback(
    (updates) => {
      setPatient((prev) => ({ ...prev, ...updates }));
      showToast('Profile and language preferences saved.', 'success');
    },
    [showToast]
  );

  const addReminder = useCallback(
    (item) => {
      const next = {
        ...item,
        id: `rem-${Date.now()}`,
        displayTime: formatTime12(item.time),
        status: item.status || 'Scheduled',
      };
      setReminders((prev) => [next, ...prev]);
      showToast(`Reminder added for ${next.medicineName} at ${next.displayTime}`, 'success');
      return next;
    },
    [showToast]
  );

  const updateReminder = useCallback(
    (id, updates) => {
      setReminders((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                ...updates,
                displayTime: updates.time ? formatTime12(updates.time) : r.displayTime,
              }
            : r
        )
      );
      showToast('Reminder updated.', 'success');
    },
    [showToast]
  );

  const deleteReminder = useCallback(
    (id) => {
      setReminders((prev) => prev.filter((r) => r.id !== id));
      showToast('Reminder removed.', 'info');
    },
    [showToast]
  );

  const addHistoryRecord = useCallback((record) => {
    setHistory((prev) => [record, ...prev]);
  }, []);

  const deleteHistoryRecord = useCallback(
    (id) => {
      setHistory((prev) => prev.filter((h) => h.id !== id));
      showToast('Prescription record deleted from history.', 'info');
    },
    [showToast]
  );

  const createPharmacistReviewRequest = useCallback(
    (note = '') => {
      const reqId = `MV-REQ-${Math.floor(910 + Math.random() * 80)}`;
      const rx = prescription?.medicines?.[0] || { medicineName: 'Unknown', strength: '—', dosage: '—' };
      const med = scannedMedicine || { medicineName: 'Unknown', strength: '—', batchNumber: '—', expiryDate: '—' };
      const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const newReq = {
        id: reqId,
        patientName: patient.name,
        patientAge: patient.age,
        preferredLanguage: language,
        medicineName: rx.medicineName,
        rxStrength: rx.strength,
        packStrength: med.strength,
        dosage: `${rx.dosage || '1 Tablet'}, ${rx.frequency || 'As prescribed'}`,
        batchExpiry: `${med.batchNumber || '—'} • Exp ${med.expiryDate || '—'}`,
        difference:
          verificationResult.overall === 'match'
            ? 'Requested patient confirmation'
            : `Rx: ${rx.strength} vs Pack: ${med.strength}`,
        flag: note || verificationResult.summary,
        date: todayStr,
        timestamp: `${todayStr} • Just now`,
        status: 'Pending',
        decision: verificationResult.overall,
        comments: '',
        rxImage: prescription?.image || '/assets/sample-prescription.png',
        medImage: scannedMedicine?.image || '/assets/sample-medicine.png',
        reviewedBy: null,
      };
      setPharmacistRequests((prev) => [newReq, ...prev]);
      addHistoryRecord({
        id: reqId,
        type: 'verification',
        date: todayStr,
        title: `${rx.medicineName} (Rx ${rx.strength} vs Pack ${med.strength})`,
        medicineName: rx.medicineName,
        rxStrength: rx.strength,
        packStrength: med.strength,
        clinic: prescription?.clinic || 'Clinic Prescription',
        aiStatus: verificationResult.overall,
        reviewStatus: 'Pending',
        reviewer: null,
        summary: `Sent for Pharmacist Review (${reqId}) • Pending`,
        rxImage: newReq.rxImage,
        medImage: newReq.medImage,
      });
      showToast(`Review request ${reqId} sent to licensed pharmacist.`, 'success');
      return newReq;
    },
    [prescription, scannedMedicine, patient, language, verificationResult, addHistoryRecord, showToast]
  );

  const submitPharmacistReviewDecision = useCallback(
    (requestId, decision, comments) => {
      const stamp = new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      const label =
        decision === 'match'
          ? 'Confirmed Match'
          : decision === 'mismatch'
            ? 'Confirmed Mismatch'
            : 'Unable to Verify';

      setPharmacistRequests((prev) =>
        prev.map((req) =>
          req.id === requestId
            ? {
                ...req,
                status: 'Completed',
                decision,
                comments,
                timestamp: stamp,
                reviewedBy: pharmacist.name,
              }
            : req
        )
      );
      setHistory((prev) =>
        prev.map((h) =>
          h.id === requestId
            ? {
                ...h,
                reviewStatus: label,
                reviewer: pharmacist.name,
                summary: `Pharmacist-Reviewed: ${label} • ${pharmacist.name}`,
              }
            : h
        )
      );
      showToast(`Review ${requestId} marked as ${label}.`, 'success');
    },
    [pharmacist.name, showToast]
  );

  const value = {
    language,
    setLanguage,
    languageMeta,
    t,
    patient,
    setPatient,
    updatePatientProfile,
    pharmacist,
    setPharmacist,
    activeUserRole,
    setActiveUserRole,
    prescription,
    setPrescription,
    scannedMedicine,
    setScannedMedicine,
    verificationResult,
    reminders,
    addReminder,
    updateReminder,
    deleteReminder,
    history,
    addHistoryRecord,
    deleteHistoryRecord,
    pharmacistRequests,
    createPharmacistReviewRequest,
    submitPharmacistReviewDecision,
    toast,
    setToast,
    showToast,
  };

  return <MedVerifyContext.Provider value={value}>{children}</MedVerifyContext.Provider>;
}

export function useMedVerify() {
  const ctx = useContext(MedVerifyContext);
  if (!ctx) throw new Error('useMedVerify must be used within MedVerifyProvider');
  return ctx;
}
