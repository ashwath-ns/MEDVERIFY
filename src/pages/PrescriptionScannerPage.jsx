import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  UploadCloud,
  Upload,
  Camera,
  Loader2,
  Info,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { PatientLayout } from '../components/PatientLayout';
import { CameraModal } from '../components/CameraModal';
import { useMedVerify } from '../context/MedVerifyContext';
import { medverifyApi } from '../services/api';

export default function PrescriptionScannerPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { prescription, setPrescription, showToast } = useMedVerify();

  const [preview, setPreview] = useState(prescription?.image || '/assets/sample-prescription.png');
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState('sample-prescription.png');
  const [dragActive, setDragActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  const acceptFile = (file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast('File size must be under 10 MB.', 'error');
      return;
    }
    const valid = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!valid.includes(file.type)) {
      showToast('Unsupported format. Please upload JPG, PNG, WEBP, or PDF.', 'error');
      return;
    }
    setSelectedFile(file);
    setFileName(file.name);
    if (file.type === 'application/pdf') {
      setPreview('/assets/sample-prescription.png');
      showToast(`PDF "${file.name}" attached and ready for OCR.`, 'success');
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result);
        showToast(`Image "${file.name}" loaded.`, 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCapture = (dataUrl) => {
    setPreview(dataUrl);
    setFileName(`camera-rx-${Date.now()}.jpg`);
    setSelectedFile(null);
    showToast('Prescription photo captured from camera.', 'success');
  };

  const handleExtract = async () => {
    if (!preview) {
      showToast('Please upload or capture a prescription image first.', 'warning');
      return;
    }
    setScanning(true);
    try {
      const result = await medverifyApi.extractPrescription(selectedFile);
      setPrescription((prev) => ({
        ...prev,
        image: preview,
        clinic: result.clinic || prev.clinic,
        date: result.date || prev.date,
        unclearNote: result.unclearNote ?? true,
        medicines: result.medicines?.length ? result.medicines : prev.medicines,
      }));
      showToast('OCR extraction complete. Please review and confirm details.', 'success');
      navigate('/prescription-results');
    } catch (err) {
      showToast(err.message || 'OCR extraction failed. Please try again.', 'error');
    } finally {
      setScanning(false);
    }
  };

  return (
    <PatientLayout activeNav="scan">
      <div className="max-w-5xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-primary font-label text-label-md hover:underline mb-2"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Dashboard</span>
            </Link>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Scan Your Prescription
            </h1>
            <p className="font-body text-body-lg text-on-surface-muted">
              Upload a clear photo of your doctor&apos;s prescription to extract medicine details.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm self-start shrink-0">
            <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
            <span>Step 1 of 3 • Prescription OCR</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Dropzone */}
          <div className="lg:col-span-7 bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                acceptFile(e.dataTransfer.files?.[0]);
              }}
              className={`border-2 border-dashed rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-md transition-colors ${
                dragActive ? 'border-primary bg-primary-container/40' : 'border-primary/40 bg-surface'
              }`}
            >
              <div className="w-16 h-16 rounded-full bg-primary-container text-primary flex items-center justify-center">
                <UploadCloud className="w-8 h-8" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <p className="font-title text-title-lg text-on-surface">
                  Drag and drop prescription photo here
                </p>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Supported formats: JPG, PNG, PDF (Max 10 MB)
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,application/pdf"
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
                  <span>Upload Prescription</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCameraOpen(true)}
                  className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-secondary-dark text-on-secondary-dark hover:opacity-95 font-label text-label-lg shadow-sm transition-opacity"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>Capture with Camera</span>
                </button>
              </div>
            </div>

            {scanning && (
              <div
                role="status"
                className="p-gutter-md rounded-lg bg-primary-container border border-primary-border flex items-center gap-gutter-sm"
              >
                <Loader2 className="w-5 h-5 text-primary animate-spin shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-title text-title-md text-on-primary-container">
                    Reading prescription with AI OCR...
                  </p>
                  <p className="font-body text-body-sm text-on-primary-container">
                    Extracting medicine names, strengths, and dosage instructions.
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-gutter-sm p-gutter-md rounded-md bg-surface-subtle text-on-surface-muted">
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-sm">
                Tip: Place the prescription on a flat, well-lit surface. If any handwriting is unclear, MedVerify will
                ask you to confirm rather than guessing.
              </p>
            </div>
          </div>

          {/* Preview */}
          <div className="lg:col-span-5 bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-lg text-on-surface">Prescription Preview</h2>
              <span
                className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                  preview
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-surface-subtle text-on-surface-muted'
                }`}
              >
                {preview ? 'Ready' : 'Empty'}
              </span>
            </div>

            {preview ? (
              <>
                <img
                  src={preview}
                  alt="Uploaded prescription preview"
                  className="w-full h-72 object-cover rounded-lg border border-outline-subtle"
                />
                <p className="font-mono text-label-sm text-on-surface-muted truncate">{fileName}</p>
              </>
            ) : (
              <div className="w-full h-72 rounded-lg border border-dashed border-outline flex flex-col items-center justify-center gap-3 text-on-surface-muted bg-surface p-4 text-center">
                <p className="font-body text-body-md">No prescription image selected.</p>
                <button
                  type="button"
                  onClick={() => {
                    setPreview('/assets/sample-prescription.png');
                    setFileName('sample-prescription.png');
                  }}
                  className="px-3 py-1.5 rounded-md border border-primary-border bg-primary-container text-primary font-label text-label-sm"
                >
                  Load Sample Prescription
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setCameraOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded-md border border-outline-subtle bg-surface text-on-surface hover:border-primary font-label text-label-md transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Retake</span>
              </button>
              <button
                type="button"
                disabled={!preview}
                onClick={() => {
                  setPreview('');
                  setSelectedFile(null);
                  setFileName('');
                  showToast('Preview removed.', 'info');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded-md border border-error-border bg-error-container text-on-error-container disabled:opacity-40 font-label text-label-md transition-opacity"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Remove</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleExtract}
              disabled={scanning || !preview}
              className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-50 font-label text-label-lg shadow-sm transition-colors"
            >
              {scanning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Extracting Details...</span>
                </>
              ) : (
                <>
                  <span>Extract &amp; Review Details</span>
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
        title="Capture Prescription Photo"
      />
    </PatientLayout>
  );
}
