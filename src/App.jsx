import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MedVerifyProvider } from './context/MedVerifyContext';
import { ToastContainer } from './components/ToastContainer';

import LandingPage from './pages/LandingPage';
import LanguageSelectionPage from './pages/LanguageSelectionPage';
import PatientLoginPage from './pages/PatientLoginPage';
import PatientRegistrationPage from './pages/PatientRegistrationPage';
import PharmacistLoginPage from './pages/PharmacistLoginPage';
import PatientDashboardPage from './pages/PatientDashboardPage';
import PrescriptionScannerPage from './pages/PrescriptionScannerPage';
import PrescriptionExtractionPage from './pages/PrescriptionExtractionPage';
import MedicineScannerPage from './pages/MedicineScannerPage';
import MedicineExtractionPage from './pages/MedicineExtractionPage';
import MedicineVerificationPage from './pages/MedicineVerificationPage';
import MultilingualExplanationPage from './pages/MultilingualExplanationPage';
import VoiceAssistantPage from './pages/VoiceAssistantPage';
import MedicineRemindersPage from './pages/MedicineRemindersPage';
import MedicineInfoPage from './pages/MedicineInfoPage';
import PrescriptionHistoryPage from './pages/PrescriptionHistoryPage';
import PatientProfilePage from './pages/PatientProfilePage';
import PharmacistDashboardPage from './pages/PharmacistDashboardPage';
import PharmacistReviewDetailsPage from './pages/PharmacistReviewDetailsPage';
import PharmacistReviewHistoryPage from './pages/PharmacistReviewHistoryPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <MedVerifyProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public & Auth */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/language" element={<LanguageSelectionPage />} />
          <Route path="/login" element={<PatientLoginPage initialView="login" />} />
          <Route path="/forgot-password" element={<PatientLoginPage initialView="forgot" />} />
          <Route path="/register" element={<PatientRegistrationPage />} />
          <Route path="/pharmacist/login" element={<PharmacistLoginPage />} />

          {/* Patient Portal */}
          <Route path="/dashboard" element={<PatientDashboardPage />} />
          <Route path="/scan-prescription" element={<PrescriptionScannerPage />} />
          <Route path="/prescription-results" element={<PrescriptionExtractionPage />} />
          <Route path="/scan-medicine" element={<MedicineScannerPage />} />
          <Route path="/medicine-results" element={<MedicineExtractionPage />} />
          <Route path="/verify" element={<MedicineVerificationPage />} />
          <Route path="/explain" element={<MultilingualExplanationPage />} />
          <Route path="/voice-assistant" element={<VoiceAssistantPage />} />
          <Route path="/reminders" element={<MedicineRemindersPage />} />
          <Route path="/medicine-info" element={<MedicineInfoPage />} />
          <Route path="/history" element={<PrescriptionHistoryPage />} />
          <Route path="/profile" element={<PatientProfilePage />} />

          {/* Pharmacist Portal */}
          <Route path="/pharmacist" element={<PharmacistDashboardPage />} />
          <Route path="/pharmacist/reviews/:requestId" element={<PharmacistReviewDetailsPage />} />
          <Route path="/pharmacist/history" element={<PharmacistReviewHistoryPage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </MedVerifyProvider>
  );
}
