import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Square,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { PatientLayout } from '../components/PatientLayout';
import { useMedVerify } from '../context/MedVerifyContext';
import { LANGUAGES } from '../i18n/translations';

export default function MultilingualExplanationPage() {
  const { language, setLanguage, languageMeta, t, prescription, scannedMedicine, verificationResult } =
    useMedVerify();
  const [audioStatus, setAudioStatus] = useState('');
  const [speaking, setSpeaking] = useState(false);

  const rxMed = prescription?.medicines?.[0] || {
    medicineName: 'Paracetamol',
    strength: '500 mg',
    dosage: '1 Tablet',
    frequency: 'Twice daily (1-0-1)',
    duration: '5 Days',
  };
  const packStrength = scannedMedicine?.strength || '650 mg';
  const isMismatch = verificationResult.overall === 'mismatch';

  const warningText = isMismatch
    ? t.explanation.buildMismatchWarning(rxMed.medicineName, rxMed.strength, packStrength)
    : t.explanation.buildMatchWarning(rxMed.medicineName, rxMed.strength);

  const instructionsText = t.explanation.buildInstructions(
    rxMed.medicineName,
    rxMed.strength,
    rxMed.dosage,
    rxMed.frequency,
    rxMed.duration
  );

  const simpleText = isMismatch
    ? t.explanation.buildSimpleMismatch(rxMed.medicineName, rxMed.strength, packStrength)
    : t.explanation.buildSimpleMatch(rxMed.medicineName, rxMed.strength, rxMed.dosage);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  useEffect(() => {
    setAudioStatus(t.explanation.readyToRead);
    stopSpeech();
    return () => stopSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const speakText = (fromStart = true) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setAudioStatus('Text-to-Speech is not supported in this browser.');
      return;
    }
    const synth = window.speechSynthesis;
    if (!fromStart && synth.paused) {
      synth.resume();
      setSpeaking(true);
      setAudioStatus(`Playing audio in ${languageMeta.display}...`);
      return;
    }
    synth.cancel();
    const fullText = `${warningText}. ${instructionsText}. ${simpleText}`;
    const utter = new SpeechSynthesisUtterance(fullText);
    utter.lang = languageMeta.speechLang;
    utter.rate = 0.92;
    utter.onstart = () => {
      setSpeaking(true);
      setAudioStatus(`Playing audio in ${languageMeta.display}...`);
    };
    utter.onend = () => {
      setSpeaking(false);
      setAudioStatus(`Finished playing in ${languageMeta.display}`);
    };
    utter.onerror = () => {
      setSpeaking(false);
      setAudioStatus(`Voice pack unavailable for ${languageMeta.label}; displaying translated text.`);
    };
    synth.speak(utter);
  };

  const pauseSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setSpeaking(false);
      setAudioStatus('Paused');
    }
  };

  return (
    <PatientLayout activeNav="verify">
      <div className="max-w-4xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-md">
          <div>
            <Link
              to="/verify"
              className="inline-flex items-center gap-1.5 text-primary font-label text-label-md hover:underline mb-2"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.explanation.backToVerify}</span>
            </Link>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {t.explanation.title}
            </h1>
          </div>

          {/* All 8 Language Selector Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`px-3 py-1.5 rounded-full font-label text-label-sm transition-colors ${
                  language === lang.code
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-card border border-outline-subtle text-on-surface hover:border-primary'
                }`}
              >
                {lang.native}
              </button>
            ))}
            <Link
              to="/language"
              className="px-3 py-1.5 rounded-full bg-surface-subtle text-primary font-label text-label-sm hover:underline"
            >
              {t.common.changeLanguage}
            </Link>
          </div>
        </div>

        {/* Audio Playback Controls */}
        <section
          id="audio"
          className="bg-primary-container border border-primary-border rounded-xl p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Volume2 className={`w-6 h-6 ${speaking ? 'animate-pulse' : ''}`} aria-hidden="true" />
            </div>
            <div>
              <p className="font-title text-title-md text-on-primary-container">
                {t.explanation.audioTitle}
              </p>
              <p className="font-body text-body-sm text-on-primary-container">
                {audioStatus || t.explanation.readyToRead}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => speakText(false)}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>{t.explanation.listen}</span>
            </button>
            <button
              type="button"
              onClick={pauseSpeech}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-surface-card text-on-surface border border-outline-subtle hover:border-primary font-label text-label-md transition-colors"
            >
              <Pause className="w-4 h-4" aria-hidden="true" />
              <span>{t.explanation.pause}</span>
            </button>
            <button
              type="button"
              onClick={() => speakText(true)}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-surface-card text-on-surface border border-outline-subtle hover:border-primary font-label text-label-md transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t.explanation.replay}</span>
            </button>
            {speaking && (
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setAudioStatus('Stopped');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-md bg-error-container text-on-error-container border border-error-border font-label text-label-md"
              >
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.explanation.stop}</span>
              </button>
            )}
          </div>
        </section>

        {/* Main Explanation Card */}
        <article className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md border-b border-outline-subtle">
            <div>
              <p className="font-label text-label-sm text-on-surface-muted">Medicine Name (Preserved)</p>
              <h2 className="font-headline text-headline-md text-on-surface">
                {rxMed.medicineName}{' '}
                {isMismatch ? `(${rxMed.strength} vs ${packStrength})` : `(${rxMed.strength})`}
              </h2>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-label text-label-sm ${
                isMismatch
                  ? 'bg-warning-container text-on-warning-container border-warning-border'
                  : 'bg-success-container text-on-success-container border-success-border'
              }`}
            >
              {isMismatch ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Strength Difference</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Matched</span>
                </>
              )}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <div
              className={`p-gutter-md rounded-lg border ${
                isMismatch
                  ? 'bg-warning-container border-warning-border'
                  : 'bg-success-container border-success-border'
              }`}
            >
              <p
                className={`font-label text-label-md mb-1 ${
                  isMismatch ? 'text-on-warning-container' : 'text-on-success-container'
                }`}
              >
                {t.explanation.importantWarning}
              </p>
              <p
                className={`font-body text-body-lg font-medium ${
                  isMismatch ? 'text-on-warning-container' : 'text-on-success-container'
                }`}
              >
                {warningText}
              </p>
            </div>

            <div className="p-gutter-md rounded-lg bg-surface border border-outline-subtle">
              <p className="font-label text-label-md text-on-surface-muted mb-1">
                {t.explanation.rxInstructions}
              </p>
              <p className="font-body text-body-lg text-on-surface">{instructionsText}</p>
            </div>

            <div className="p-gutter-md rounded-lg bg-surface border border-outline-subtle">
              <p className="font-label text-label-md text-on-surface-muted mb-1">
                {t.explanation.simpleExplanation}
              </p>
              <p className="font-body text-body-lg text-on-surface">{simpleText}</p>
            </div>

            <div className="p-gutter-md rounded-lg bg-secondary-container/60 border border-secondary/30 flex flex-col gap-2">
              <p className="font-label text-label-md text-on-secondary-container flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-secondary-dark" aria-hidden="true" />
                <span>{t.explanation.keySafetyTips}</span>
              </p>
              <ul className="list-disc list-inside space-y-1 font-body text-body-md text-on-secondary-container">
                <li>{t.explanation.safetyTip1}</li>
                <li>{t.explanation.safetyTip2}</li>
                <li>{t.explanation.safetyTip3}</li>
              </ul>
            </div>
          </div>
        </article>
      </div>
    </PatientLayout>
  );
}
