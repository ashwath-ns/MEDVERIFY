import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, AlertCircle, Check } from 'lucide-react';
import { Modal } from './Modal';

export function CameraModal({ open, onClose, onCapture, title = 'Capture Photo', barcodeMode = false }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);
  const [facingMode, setFacingMode] = useState('environment');
  const [detectedCode, setDetectedCode] = useState('');

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) {
      stopStream();
      setError('');
      setDetectedCode('');
      return undefined;
    }

    let cancelled = false;
    async function startCamera() {
      setStarting(true);
      setError('');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Camera access is not supported in this browser. Please upload an image file instead.');
        setStarting(false);
        return;
      }
      try {
        stopStream();
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        setError(
          err?.name === 'NotAllowedError'
            ? 'Camera permission was denied. Please allow camera access in your browser settings or upload an image file.'
            : 'Unable to start camera device. You can still upload an image or use a sample photo.'
        );
      } finally {
        if (!cancelled) setStarting(false);
      }
    }

    startCamera();
    return () => {
      cancelled = true;
      stopStream();
    };
  }, [open, facingMode]);

  // Progressive BarcodeDetector API support when in barcodeMode
  useEffect(() => {
    if (!open || !barcodeMode || error || typeof window === 'undefined' || !('BarcodeDetector' in window)) {
      return undefined;
    }
    let active = true;
    const detector = new window.BarcodeDetector({
      formats: ['ean_13', 'ean_8', 'qr_code', 'code_128', 'upc_a', 'upc_e'],
    });
    const timer = setInterval(async () => {
      if (!active || !videoRef.current || videoRef.current.readyState < 2) return;
      try {
        const codes = await detector.detect(videoRef.current);
        if (codes.length > 0 && codes[0].rawValue) {
          setDetectedCode(codes[0].rawValue);
        }
      } catch {
        // ignore intermittent frame detection failures
      }
    }, 600);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [open, barcodeMode, error]);

  const handleSnap = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 960;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    onCapture?.(dataUrl, detectedCode);
    onClose?.();
  };

  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-xl">
      {error ? (
        <div className="p-gutter-md rounded-lg bg-warning-container border border-warning-border text-on-warning-container flex items-start gap-gutter-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <p className="font-label text-label-md">Camera Unavailable</p>
            <p className="font-body text-body-sm">{error}</p>
          </div>
        </div>
      ) : (
        <div className="relative rounded-lg overflow-hidden bg-on-surface aspect-[4/3] flex items-center justify-center">
          <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
          {barcodeMode && (
            <div className="absolute inset-8 border-2 border-secondary rounded-lg pointer-events-none flex items-end justify-center p-2">
              <span className="px-2.5 py-1 rounded bg-on-surface/75 text-white font-label text-label-sm">
                {detectedCode ? `Detected: ${detectedCode}` : 'Align barcode or QR code inside frame'}
              </span>
            </div>
          )}
          {starting && (
            <div className="absolute inset-0 bg-on-surface/60 flex items-center justify-center text-white font-label text-label-md">
              Starting camera...
            </div>
          )}
        </div>
      )}

      {detectedCode && (
        <div className="p-3 rounded-md bg-success-container border border-success-border text-on-success-container flex items-center gap-2 font-label text-label-md">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Barcode detected: <span className="font-mono">{detectedCode}</span></span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-2">
        <button
          type="button"
          onClick={() => setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))}
          className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md border border-outline-subtle bg-surface text-on-surface hover:border-primary font-label text-label-md transition-colors"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Switch Camera</span>
        </button>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-2.5 rounded-md border border-outline-subtle text-on-surface-muted hover:text-on-surface font-label text-label-md"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSnap}
            disabled={Boolean(error) || starting}
            className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-50 font-label text-label-md shadow-sm transition-colors"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>{detectedCode ? 'Use Detected Code' : 'Capture Photo'}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
