// Normalizes medicine names, strengths, dosage forms, and checks expiry dates
// Preserves exact numerical values and units when reporting mismatches.

function cleanText(val) {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function parseStrength(str) {
  const cleaned = cleanText(str);
  const match = cleaned.match(/(\d+(?:\.\d+)?)\s*(mg|mcg|g|ml|iu|%)/i);
  if (!match) return null;
  let value = parseFloat(match[1]);
  const unit = match[2].toLowerCase();
  // Normalize g -> mg for accurate comparison while keeping original display
  if (unit === 'g') {
    return { normalizedMg: value * 1000, unit: 'mg', raw: str };
  }
  if (unit === 'mcg') {
    return { normalizedMg: value / 1000, unit: 'mg', raw: str };
  }
  return { normalizedMg: value, unit, raw: str };
}

export function isExpiryDateExpired(expiryStr) {
  if (!expiryStr) return { expired: false, valid: false, message: 'Expiry not provided' };
  const cleaned = String(expiryStr).trim();
  const mmYyyy = cleaned.match(/^(\d{1,2})\s*[/\-]\s*(\d{2,4})$/);
  if (!mmYyyy) {
    return { expired: false, valid: false, message: 'Unreadable expiry format' };
  }
  const month = parseInt(mmYyyy[1], 10);
  let year = parseInt(mmYyyy[2], 10);
  if (year < 100) year += 2000;
  if (month < 1 || month > 12) {
    return { expired: false, valid: false, message: 'Invalid expiry month' };
  }
  const now = new Date();
  const expiryEnd = new Date(year, month, 0, 23, 59, 59); // last day of expiry month
  const expired = expiryEnd < now;
  const daysLeft = Math.ceil((expiryEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return {
    expired,
    valid: true,
    expiringSoon: !expired && daysLeft <= 90,
    daysLeft,
    message: expired ? 'Expired medicine detected' : `Valid (${String(month).padStart(2, '0')}/${year})`,
  };
}

export function comparePrescriptionAndMedicine(prescription, medicine) {
  if (!prescription || !medicine) {
    return {
      overall: 'unable',
      summary: 'Missing prescription or scanned medicine details.',
      fields: {
        name: 'unable',
        strength: 'unable',
        form: 'unable',
      },
      differences: [],
      expiryStatus: { expired: false, valid: false, message: 'Not checked' },
    };
  }

  const rxName = cleanText(prescription.medicineName);
  const medName = cleanText(medicine.medicineName);
  const nameStatus =
    !rxName || !medName
      ? 'unable'
      : rxName === medName || rxName.includes(medName) || medName.includes(rxName)
        ? 'match'
        : 'mismatch';

  const rxStrength = parseStrength(prescription.strength);
  const medStrength = parseStrength(medicine.strength);
  let strengthStatus = 'unable';
  if (prescription.strength && medicine.strength) {
    if (rxStrength && medStrength && rxStrength.unit === medStrength.unit) {
      strengthStatus = rxStrength.normalizedMg === medStrength.normalizedMg ? 'match' : 'mismatch';
    } else if (cleanText(prescription.strength) === cleanText(medicine.strength)) {
      strengthStatus = 'match';
    } else {
      strengthStatus = 'mismatch';
    }
  }

  const rxFormRaw = cleanText(prescription.dosageForm || prescription.dosage);
  const medFormRaw = cleanText(medicine.dosageForm);
  let formStatus = 'unable';
  if (rxFormRaw && medFormRaw) {
    const knownForms = ['tablet', 'capsule', 'syrup', 'injection', 'drops', 'cream', 'gel', 'inhaler', 'suspension'];
    const rxForm = knownForms.find((f) => rxFormRaw.includes(f)) || rxFormRaw;
    const medForm = knownForms.find((f) => medFormRaw.includes(f)) || medFormRaw;
    formStatus = rxForm === medForm ? 'match' : 'mismatch';
  }

  const expiryStatus = isExpiryDateExpired(medicine.expiryDate);

  const differences = [];
  if (nameStatus === 'mismatch') {
    differences.push(`Medicine name differs (Prescription: ${prescription.medicineName} vs Package: ${medicine.medicineName})`);
  }
  if (strengthStatus === 'mismatch') {
    differences.push(`Strength differs (Prescription: ${prescription.strength} vs Package: ${medicine.strength})`);
  }
  if (formStatus === 'mismatch') {
    differences.push(`Dosage form differs (Prescription: ${prescription.dosageForm || prescription.dosage} vs Package: ${medicine.dosageForm})`);
  }
  if (expiryStatus.expired) {
    differences.push(`Expired package detected (Expiry: ${medicine.expiryDate})`);
  }

  let overall = 'match';
  if (nameStatus === 'mismatch' || strengthStatus === 'mismatch' || formStatus === 'mismatch' || expiryStatus.expired) {
    overall = 'mismatch';
  } else if (nameStatus === 'unable' || strengthStatus === 'unable' || formStatus === 'unable') {
    overall = 'unable';
  }

  const summary =
    overall === 'mismatch'
      ? differences.join(' • ')
      : overall === 'unable'
        ? 'Some fields could not be read confidently. Please confirm with a pharmacist.'
        : `Prescription and scanned package both list ${prescription.medicineName} ${prescription.strength} ${medicine.dosageForm || 'Tablet'}.`;

  return {
    overall,
    summary,
    fields: {
      name: nameStatus,
      strength: strengthStatus,
      form: formStatus,
    },
    differences,
    expiryStatus,
  };
}
