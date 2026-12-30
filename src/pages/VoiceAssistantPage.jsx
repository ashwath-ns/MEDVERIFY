import React, { useEffect, useRef, useState } from 'react';
import { Globe, Mic, MicOff, ShieldCheck, Play, RotateCcw, Send } from 'lucide-react';
import { PatientLayout } from '../components/PatientLayout';
import { useMedVerify } from '../context/MedVerifyContext';
import { LANGUAGES } from '../i18n/translations';

export default function VoiceAssistantPage() {
  const { language, setLanguage, languageMeta, t, prescription, scannedMedicine, verificationResult } =
    useMedVerify();

  const recognitionRef = useRef(null);
  const [listening, setListening] = useState(false);
  const [typedInput, setTypedInput] = useState('');
  const [transcript, setTranscript] = useState(t.voice.sampleQuestion);
  const [notice, setNotice] = useState('');

  const rxMed = prescription?.medicines?.[0] || {
    medicineName: 'Paracetamol',
    strength: '500 mg',
    dosage: '1 Tablet',
    frequency: 'twice daily',
    duration: '5 Days',
  };
  const packStrength = scannedMedicine?.strength || '650 mg';
  const isMismatch = verificationResult.overall === 'mismatch';

  const buildGroundedResponse = (qText) => {
    const lower = String(qText || '').toLowerCase();
    if (lower.includes('expir') || lower.includes('date')) {
      return `Scanned ${scannedMedicine?.medicineName || rxMed.medicineName} package expiry date is ${scannedMedicine?.expiryDate || '08/2028'} (Batch: ${scannedMedicine?.batchNumber || 'PCM-2409A'}). ${t.explanation.safetyTip2}`;
    }
    if (lower.includes('manufactur') || lower.includes('company')) {
      return `The scanned package lists manufacturer: ${scannedMedicine?.manufacturer || 'Apex Lifesciences Pvt. Ltd.'}.`;
    }
    return isMismatch
      ? `${t.explanation.buildInstructions(rxMed.medicineName, rxMed.strength, rxMed.dosage, rxMed.frequency, rxMed.duration)} ${t.explanation.buildSimpleMismatch(rxMed.medicineName, rxMed.strength, packStrength)}`
      : `${t.explanation.buildInstructions(rxMed.medicineName, rxMed.strength, rxMed.dosage, rxMed.frequency, rxMed.duration)} ${t.explanation.buildSimpleMatch(rxMed.medicineName, rxMed.strength, rxMed.dosage)}`;
  };

  const [responseText, setResponseText] = useState(() => buildGroundedResponse(t.voice.sampleQuestion));

  useEffect(() => {
    setTranscript(t.voice.sampleQuestion);
    setResponseText(buildGroundedResponse(t.voice.sampleQuestion));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, isMismatch]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop?.();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakResponse = (text = responseText) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setNotice('Text-to-Speech is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = languageMeta.speechLang;
    utter.rate = 0.94;
    utter.onerror = () => setNotice(`Audio playback unavailable for ${languageMeta.label} in this browser.`);
    window.speechSynthesis.speak(utter);
  };

  const toggleMic = () => {
    setNotice('');
    if (listening) {
      recognitionRef.current?.stop?.();
      setListening(false);
      return;
    }

    const SpeechRecognition =
      typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      setNotice('Browser Speech-to-Text is unavailable here. Use the text box below or quick question buttons.');
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.lang = languageMeta.speechLang;
      rec.interimResults = true;
      rec.continuous = false;
      recognitionRef.current = rec;

      rec.onstart = () => setListening(true);
      rec.onresult = (event) => {
        const resultText = Array.from(event.results)
          .map((r) => r[0].transcript)
          .join(' ');
        setTranscript(resultText);
        if (event.results[event.results.length - 1].isFinal) {
          const reply = buildGroundedResponse(resultText);
          setResponseText(reply);
          speakResponse(reply);
        }
      };
      rec.onerror = (err) => {
        setListening(false);
        setNotice(
          err?.error === 'not-allowed'
            ? 'Microphone permission denied. Please allow mic access or type your question below.'
            : 'Could not capture audio. Try again or type your question below.'
        );
      };
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
      setNotice('Unable to start microphone. Please type your question below.');
    }
  };

  const submitQuestion = (q) => {
    const clean = q.trim();
    if (!clean) return;
    setTranscript(clean);
    const reply = buildGroundedResponse(clean);
    setResponseText(reply);
    setTypedInput('');
  };

  const quickPrompts = [
    t.voice.sampleQuestion,
    'What is the expiry date on this package?',
    'Who is the manufacturer?',
    'Does the scanned strength match?',
  ];

  return (
    <PatientLayout activeNav="voice">
      <div className="max-w-4xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="text-center flex flex-col items-center gap-gutter-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Spoken Language:</span>
            <select
              aria-label="Spoken Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent border-0 p-0 pr-5 font-semibold text-on-secondary-container focus:ring-0 cursor-pointer text-label-sm"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.display}
                </option>
              ))}
            </select>
          </div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Talk to MedVerify
          </h1>
          <p className="font-body text-body-lg text-on-surface-muted max-w-xl">
            Tap the microphone and ask about your confirmed prescription or scanned medicine in your own language.
          </p>
        </div>

        {/* Microphone & Recording Area */}
        <section className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-xl shadow-sm flex flex-col items-center gap-gutter-md text-center">
          <button
            type="button"
            onClick={toggleMic}
            aria-label={listening ? 'Stop voice recording' : 'Start voice recording'}
            className={`w-24 h-24 rounded-full flex items-center justify-center shadow-md transition-all active:scale-95 ${
              listening
                ? 'bg-error text-white ring-8 ring-error-container'
                : 'bg-primary text-on-primary hover:bg-primary-hover'
            }`}
          >
            {listening ? <MicOff className="w-10 h-10" aria-hidden="true" /> : <Mic className="w-10 h-10" aria-hidden="true" />}
          </button>
          <p className="font-title text-title-md text-on-surface">
            {listening ? t.voice.listening : t.voice.tapToSpeak}
          </p>

          {listening && (
            <div className="flex items-center gap-1.5 h-8" aria-hidden="true">
              <span className="w-1.5 h-5 bg-secondary rounded-full mv-wave-bar" />
              <span className="w-1.5 h-8 bg-primary rounded-full mv-wave-bar" />
              <span className="w-1.5 h-6 bg-secondary rounded-full mv-wave-bar" />
              <span className="w-1.5 h-8 bg-primary rounded-full mv-wave-bar" />
              <span className="w-1.5 h-5 bg-secondary rounded-full mv-wave-bar" />
            </div>
          )}

          {notice && (
            <p className="font-body text-body-sm text-on-warning-container bg-warning-container border border-warning-border px-3 py-2 rounded-md">
              {notice}
            </p>
          )}

          {/* Typed Fallback Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuestion(typedInput);
            }}
            className="w-full max-w-lg flex items-center gap-2 pt-2"
          >
            <input
              type="text"
              value={typedInput}
              onChange={(e) => setTypedInput(e.target.value)}
              placeholder="Or type your question here..."
              className="flex-1 px-gutter-md py-2.5 rounded-md border border-outline bg-surface text-on-surface font-body text-body-md focus:border-primary"
            />
            <button
              type="submit"
              aria-label="Send question"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          {/* Quick Suggested Questions */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => submitQuestion(prompt)}
                className="px-3 py-1.5 rounded-full bg-surface border border-outline-subtle hover:border-primary text-on-surface-muted hover:text-primary font-label text-label-sm transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </section>

        {/* Transcript & Grounded AI Response */}
        <section className="flex flex-col gap-gutter-md">
          <div className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-lg shadow-sm">
            <p className="font-label text-label-sm text-on-surface-muted mb-1">
              Your Question (Speech-to-Text Transcript)
            </p>
            <p className="font-title text-title-lg text-on-surface">&ldquo;{transcript}&rdquo;</p>
          </div>

          <div className="bg-primary-container/50 rounded-xl border border-primary-border p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                <span className="font-title text-title-md text-on-primary-container">
                  {t.voice.groundedTitle}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => speakResponse(responseText)}
                  className="p-2 rounded-md bg-surface-card text-primary border border-primary-border hover:bg-primary-container transition-colors"
                  aria-label="Play audio response"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => speakResponse(responseText)}
                  className="p-2 rounded-md bg-surface-card text-on-surface-muted border border-outline-subtle hover:border-primary transition-colors"
                  aria-label="Replay audio response"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <p className="font-body text-body-lg text-on-surface">{responseText}</p>
            <p className="font-body text-body-sm text-on-surface-muted">{t.voice.disclaimer}</p>
          </div>
        </section>
      </div>
    </PatientLayout>
  );
}
