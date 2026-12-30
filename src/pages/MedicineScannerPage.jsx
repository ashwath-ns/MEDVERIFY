import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PackageSearch,
  ScanBarcode,
  Upload,
  Camera,
  Loader2,
  ArrowRight,
  QrCode,
} from 'lucide-react';
import { PatientLayout } from '../components/PatientLayout';
import { CameraModal } from '../components/CameraModal';
import { useMedVerify } from '../context/MedVerifyContext';
import { medverifyApi } from '../services/api';

export default function MedicineScannerPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { scannedMedicine, setScannedMedicine, showToast } = useMedVerify();

  const [mode, setMode] = useState('photo'); // 'photo' | 'qr'
  const [preview, setPreview] = useState(scannedMedicine?.image || '/assets/sample-medicine.png');
  const [selectedFile, setSelectedFile] = useState(null);
  const [barcode, setBarcode] = useState(scannedMedicine?.barcode || '');
  const [scanning, setScanning] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  const acceptFile = (file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast('Image must be under 10 MB.', 'error');
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
      showToast(`Medicine photo "${file.name}" loaded.`, 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleCapture = (dataUrl, detectedCode) => {
    if (dataUrl) setPreview(dataUrl);
    if (detectedCode) {
      setBarcode(detectedCode);
      showToast(`Barcode detected: ${detectedCode}`, 'success');
    } else {
      showToast('Medicine package photo captured.', 'success');
    }
  };

  const handleExtract = async () => {
    setScanning(true);
    try {
      const result = await medverifyApi.extractMedicinePackage(selectedFile, barcode);
      setScannedMedicine((prev) => ({
        ...prev,
        ...result,
        image: preview || prev.image,
        barcode: barcode || result.barcode || prev.barcode,
        scannedAt: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      }));
      showToast('Medicine details extracted. Please verify below.', 'success');
      navigate('/medicine-results');
    } catch (err) {
      showToast(err.message || 'Unable to scan medicine package.', 'error');
    } finally {
      setScanning(false);
    }
  };

  return (
    <PatientLayout activeNav="scan">
      <div className="max-w-5xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Scan Your Medicine
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted">
              Photograph the medicine box, blister strip, or scan its barcode/QR code.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm self-start shrink-0">
            <PackageSearch className="w-4 h-4 text-secondary-dark" aria-hidden="true" />
            <span>Step 2 of 3 • Package Scan</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-7 bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            {/* Mode Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-md bg-surface border border-outline-subtle">
              <button
                type="button"
                onClick={() => setMode('photo')}
                className={`py-2 px-3 rounded-sm font-label text-label-md transition-colors ${
                  mode === 'photo'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                Package Photo
              </button>
              <button
                type="button"
                onClick={() => setMode('qr')}
                className={`py-2 px-3 rounded-sm font-label text-label-md transition-colors ${
                  mode === 'qr'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                Barcode / QR Scan
              </button>
            </div>

            <div className="border-2 border-dashed border-secondary/50 rounded-lg bg-surface p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <div className="w-16 h-16 rounded-full bg-secondary-container text-secondary-dark flex items-center justify-center">
                {mode === 'qr' ? (
                  <QrCode className="w-8 h-8" aria-hidden="true" />
                ) : (
                  <ScanBarcode className="w-8 h-8" aria-hidden="true" />
                )}
              </div>
              <div>
                <p className="font-title text-title-lg text-on-surface">
                  {mode === 'qr'
                    ? 'Align barcode or QR code inside the frame'
                    : 'Upload or capture medicine package'}
                </p>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Make sure the medicine name, strength (mg), and expiry date are visible.
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => acceptFile(e.target.files?.[0])}
              />
              <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shadow-sm transition-colors"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Upload Medicine Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCameraOpen(true)}
                  className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-secondary-dark text-on-secondary-dark hover:opacity-95 font-label text-label-lg shadow-sm transition-opacity"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>Open Camera Scanner</span>
                </button>
              </div>
            </div>

            {mode === 'qr' && (
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">
                  Or enter barcode / GTIN manually
                </span>
                <input
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="e.g., 8901234567890"
                  className="w-full px-gutter-md py-2.5 rounded-md border border-outline bg-surface-card font-mono text-mono-md focus:border-primary"
                />
              </label>
            )}

            {scanning && (
              <div
                role="status"
                className="p-gutter-md rounded-lg bg-secondary-container border border-secondary/30 flex items-center gap-gutter-sm"
              >
                <Loader2 className="w-5 h-5 text-secondary-dark animate-spin shrink-0" aria-hidden="true" />
                <p className="font-body text-body-md text-on-secondary-container">
                  Extracting medicine name, strength, batch, and expiry date...
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-on-surface">Captured Package Preview</h2>
            <img
              src={preview}
              alt="Scanned medicine package preview"
              className="w-full h-64 object-cover rounded-lg border border-outline-subtle"
            />
            {barcode && (
              <p className="font-mono text-label-sm text-on-surface-muted">
                Barcode: <span className="text-on-surface">{barcode}</span>
              </p>
            )}
            <button
              type="button"
              onClick={handleExtract}
              disabled={scanning}
              className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-50 font-label text-label-lg shadow-sm transition-colors"
            >
              {scanning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Scanning...</span>
                </>
              ) : (
                <>
                  <span>Extract Medicine Details</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <CameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={handleCapture}
        title={mode === 'qr' ? 'Scan Barcode / QR Code' : 'Capture Medicine Package'}
        barcodeMode={mode === 'qr'}
      />
    </PatientLayout>
  );
}
