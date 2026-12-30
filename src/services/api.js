// MedVerify REST API Client Layer
// Connects to the Python Flask REST API configured via VITE_API_BASE_URL.
// Falls back cleanly to localStorage-backed demo responses when no backend URL is set.

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const DEMO_MODE = import.meta.env.VITE_ENABLE_DEMO_MODE !== 'false';

export const isBackendConfigured = () => Boolean(API_BASE_URL);

async function request(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error('BACKEND_NOT_CONFIGURED');
  }
  const token = localStorage.getItem('medverify_token');
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errData = await response.json();
      message = errData.error || errData.message || message;
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }
  return response.json();
}

export const medverifyApi = {
  // Authentication
  async loginPatient(credentials) {
    if (isBackendConfigured()) {
      return request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ ...credentials, role: 'patient' }),
      });
    }
    if (!DEMO_MODE) throw new Error('API URL not configured');
    return { demo: true, token: 'demo-patient-token' };
  },

  async loginPharmacist(credentials) {
    if (isBackendConfigured()) {
      return request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ ...credentials, role: 'pharmacist' }),
      });
    }
    if (!DEMO_MODE) throw new Error('API URL not configured');
    return { demo: true, token: 'demo-pharmacist-token' };
  },

  async registerUser(payload) {
    if (isBackendConfigured()) {
      return request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    if (!DEMO_MODE) throw new Error('API URL not configured');
    return { demo: true, token: 'demo-token', user: payload };
  },

  // OCR Prescription Extraction
  async extractPrescription(file) {
    if (isBackendConfigured() && file) {
      const formData = new FormData();
      formData.append('image', file);
      return request('/api/ocr/prescription', { method: 'POST', body: formData });
    }
    // Simulated OCR delay & structured result (preserves realistic workflow)
    await new Promise((res) => setTimeout(res, 1100));
    return {
      demo: true,
      clinic: 'Dr. Kulkarni Clinic',
      date: '30 Dec 2026',
      unclearNote: true,
      medicines: [
        {
          id: `rx-item-${Date.now()}`,
          medicineName: 'Paracetamol',
          strength: '500 mg',
          dosage: '1 Tablet',
          dosageForm: 'Tablet',
          frequency: 'Twice daily (1-0-1)',
          duration: '5 Days',
          instructions: 'After food (Unclear note — confirm)',
          confidence: 0.78,
        },
      ],
    };
  },

  // Medicine Package Scan / Barcode OCR
  async extractMedicinePackage(file, barcode = '') {
    if (isBackendConfigured()) {
      const formData = new FormData();
      if (file) formData.append('image', file);
      if (barcode) formData.append('barcode', barcode);
      return request('/api/ocr/medicine', { method: 'POST', body: formData });
    }
    await new Promise((res) => setTimeout(res, 1000));
    return {
      demo: true,
      medicineName: 'Paracetamol',
      strength: '650 mg',
      dosageForm: 'Tablet',
      manufacturer: 'Apex Lifesciences Pvt. Ltd.',
      batchNumber: 'PCM-2409A',
      expiryDate: '08/2028',
      barcode: barcode || '8901234567890',
    };
  },

  // Medicine Comparison Engine
  async verifyMedicine(prescription, medicine) {
    if (isBackendConfigured()) {
      return request('/api/verify/compare', {
        method: 'POST',
        body: JSON.stringify({ prescription, medicine }),
      });
    }
    return null; // Client falls back to src/utils/comparisonEngine.js
  },

  // Multilingual Translation
  async translateExplanation(payload, targetLang) {
    if (isBackendConfigured()) {
      return request('/api/translate', {
        method: 'POST',
        body: JSON.stringify({ ...payload, targetLang }),
      });
    }
    return null; // Uses built-in 8-language dictionary in src/i18n/translations.js
  },

  // Voice Query Grounded Assistant
  async askVoiceAssistant(transcript, langCode, context) {
    if (isBackendConfigured()) {
      return request('/api/voice/query', {
        method: 'POST',
        body: JSON.stringify({ transcript, langCode, context }),
      });
    }
    return null; // Handled client-side using confirmed records + translations
  },

  // Pharmacist Review Requests
  async submitPharmacistReview(requestId, payload) {
    if (isBackendConfigured()) {
      return request(`/api/pharmacist/reviews/${requestId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    }
    return { demo: true, requestId, ...payload };
  },

  // Reminders CRUD
  async saveReminder(reminder) {
    if (isBackendConfigured()) {
      return request('/api/reminders', {
        method: reminder.id ? 'PUT' : 'POST',
        body: JSON.stringify(reminder),
      });
    }
    return { demo: true, reminder };
  },
};
