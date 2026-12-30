import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Volume2,
  FileScan,
  PackageSearch,
  GitCompare,
  Languages,
  Mic,
  UserCheck,
  Camera,
  ScanBarcode,
  Globe,
  BookOpen,
  Headphones,
  Stethoscope,
  Menu,
  X,
} from 'lucide-react';
import { MedVerifyLogo } from '../components/MedVerifyLogo';
import { useMedVerify } from '../context/MedVerifyContext';
import { LANGUAGES } from '../i18n/translations';

export default function LandingPage() {
  const { language, setLanguage, t } = useMedVerify();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLanguagePick = (code) => {
    setLanguage(code);
    navigate('/language');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-surface-card border-b border-outline-subtle">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <Link to="/" className="flex items-center gap-gutter-sm shrink-0">
            <MedVerifyLogo size={36} showBadge={true} />
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-surface leading-tight">MedVerify</span>
              <span className="font-label text-label-sm text-secondary-dark hidden sm:inline">
                Scan. Verify. Understand.
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-gutter-lg" aria-label="Primary">
            <a href="#top" className="font-label text-label-lg text-primary">
              {t.nav.home}
            </a>
            <a
              href="#features"
              className="font-label text-label-lg text-on-surface-muted hover:text-primary transition-colors"
            >
              {t.nav.features}
            </a>
            <a
              href="#how-it-works"
              className="font-label text-label-lg text-on-surface-muted hover:text-primary transition-colors"
            >
              {t.nav.howItWorks}
            </a>
            <a
              href="#why-medverify"
              className="font-label text-label-lg text-on-surface-muted hover:text-primary transition-colors"
            >
              {t.nav.about}
            </a>
          </nav>

          <div className="flex items-center gap-gutter-sm">
            <Link
              to="/language"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-outline-subtle bg-surface text-on-surface hover:border-primary transition-colors"
            >
              <Languages className="w-4 h-4 text-primary" aria-hidden="true" />
              <span className="font-label text-label-md">
                {language === 'en' ? 'English / ಕನ್ನಡ' : `${LANGUAGES.find((l) => l.code === language)?.native || 'English'}`}
              </span>
            </Link>
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center justify-center px-gutter-md py-2 rounded-md text-primary hover:bg-primary-container transition-colors"
            >
              <span className="font-label text-label-lg">{t.nav.login}</span>
            </Link>
            <Link
              to="/language"
              className="inline-flex items-center justify-center px-gutter-md py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover transition-colors shadow-sm"
            >
              <span className="font-label text-label-lg">{t.nav.getStarted}</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-outline-subtle bg-surface text-on-surface"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-outline-subtle bg-surface-card px-gutter-md py-gutter-md flex flex-col gap-2">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md font-label text-label-lg text-on-surface hover:bg-surface-subtle">
              {t.nav.features}
            </a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md font-label text-label-lg text-on-surface hover:bg-surface-subtle">
              {t.nav.howItWorks}
            </a>
            <a href="#why-medverify" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md font-label text-label-lg text-on-surface hover:bg-surface-subtle">
              {t.nav.about}
            </a>
            <Link to="/language" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md font-label text-label-lg text-primary hover:bg-primary-container">
              Language: {LANGUAGES.find((l) => l.code === language)?.display}
            </Link>
            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md font-label text-label-lg text-primary hover:bg-primary-container">
              {t.nav.login}
            </Link>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="py-section px-gutter-md md:px-gutter-lg max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-xs self-start px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container border border-secondary/30">
                <ShieldCheck className="w-4 h-4 text-secondary-dark" aria-hidden="true" />
                <span className="font-label text-label-sm">AI Prescription &amp; Medicine Verification</span>
              </div>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                Your Medicine. Your Safety. Our Priority.
              </h1>
              <p className="font-body text-body-lg text-on-surface-muted max-w-prose text-pretty">
                Understand prescriptions, verify medicines and access healthcare information in your own language.
                Designed for clarity, voice accessibility, and human pharmacist review.
              </p>
              <div className="flex flex-wrap items-center gap-gutter-md">
                <Link
                  to="/language"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover transition-colors shadow-sm"
                >
                  <span className="font-label text-label-lg">{t.nav.getStarted}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-md bg-surface-card text-primary border border-primary-border hover:bg-primary-container transition-colors"
                >
                  <span className="font-label text-label-lg">Explore Features</span>
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-lg pt-gutter-sm">
                <div className="flex items-center gap-gutter-xs text-on-surface-muted">
                  <CheckCircle2 className="w-4 h-4 text-success-dark" aria-hidden="true" />
                  <span className="font-body text-body-sm">8 Indian Languages</span>
                </div>
                <div className="flex items-center gap-gutter-xs text-on-surface-muted">
                  <CheckCircle2 className="w-4 h-4 text-success-dark" aria-hidden="true" />
                  <span className="font-body text-body-sm">Voice Assistance</span>
                </div>
                <div className="flex items-center gap-gutter-xs text-on-surface-muted">
                  <CheckCircle2 className="w-4 h-4 text-success-dark" aria-hidden="true" />
                  <span className="font-body text-body-sm">Licensed Pharmacist Review</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-surface-card rounded-xl border border-outline-subtle p-gutter-md shadow-md">
                <img
                  src="/assets/hero-patient.png"
                  alt="Patient holding prescription while smartphone scans medicine packaging with AI verification shield"
                  className="w-full h-80 md:h-96 object-cover rounded-lg"
                />
                <div className="mt-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  <Link
                    to="/verify"
                    className="flex items-center gap-gutter-sm p-3 rounded-md bg-success-container border border-success-border hover:opacity-95 transition-opacity"
                  >
                    <CheckCircle2 className="w-5 h-5 text-success-dark shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-label text-label-md text-on-success-container">Medicine Verified</p>
                      <p className="font-body text-body-sm text-on-success-container">Paracetamol 500 mg</p>
                    </div>
                  </Link>
                  <Link
                    to="/explain"
                    className="flex items-center gap-gutter-sm p-3 rounded-md bg-primary-container border border-primary-border hover:opacity-95 transition-opacity"
                  >
                    <Volume2 className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-label text-label-md text-on-primary-container">Audio Ready</p>
                      <p className="font-body text-body-sm text-on-primary-container">ಕನ್ನಡ • हिन्दी • English</p>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-section px-gutter-md md:px-gutter-lg bg-surface-card border-y border-outline-subtle">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-gutter-xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface mb-gutter-sm">
                Built for clear, safe medicine decisions
              </h2>
              <p className="font-body text-body-lg text-on-surface-muted">
                Every step from reading handwritten prescriptions to confirming with a human pharmacist is designed
                for first-time smartphone users.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              <Link
                to="/scan-prescription"
                className="group bg-surface rounded-lg border border-outline-subtle hover:border-primary p-gutter-lg flex flex-col gap-gutter-sm h-full transition-colors"
              >
                <div className="w-11 h-11 rounded-md bg-primary-container text-primary flex items-center justify-center">
                  <FileScan className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary">
                  Prescription scanning
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Upload or photograph a doctor&apos;s handwritten prescription to extract medicine names, strengths, and
                  schedules cleanly.
                </p>
              </Link>

              <Link
                to="/scan-medicine"
                className="group bg-surface rounded-lg border border-outline-subtle hover:border-primary p-gutter-lg flex flex-col gap-gutter-sm h-full transition-colors"
              >
                <div className="w-11 h-11 rounded-md bg-secondary-container text-secondary-dark flex items-center justify-center">
                  <PackageSearch className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary">
                  Medicine package scanning
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Scan blister packs, strips, or boxes to read the medicine name, strength, manufacturer, and expiry
                  date.
                </p>
              </Link>

              <Link
                to="/verify"
                className="group bg-surface rounded-lg border border-outline-subtle hover:border-primary p-gutter-lg flex flex-col gap-gutter-sm h-full transition-colors"
              >
                <div className="w-11 h-11 rounded-md bg-warning-container text-on-warning-container flex items-center justify-center">
                  <GitCompare className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary">
                  AI mismatch detection
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Automatically compares prescription details against the medicine strip and flags strength or form
                  differences.
                </p>
              </Link>

              <Link
                to="/explain"
                className="group bg-surface rounded-lg border border-outline-subtle hover:border-primary p-gutter-lg flex flex-col gap-gutter-sm h-full transition-colors"
              >
                <div className="w-11 h-11 rounded-md bg-primary-container text-primary flex items-center justify-center">
                  <Languages className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary">
                  Multilingual explanations
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Read clear instructions and safety alerts in Kannada, Hindi, Telugu, Tamil, Malayalam, Marathi,
                  Bengali, or English.
                </p>
              </Link>

              <Link
                to="/voice-assistant"
                className="group bg-surface rounded-lg border border-outline-subtle hover:border-primary p-gutter-lg flex flex-col gap-gutter-sm h-full transition-colors"
              >
                <div className="w-11 h-11 rounded-md bg-secondary-container text-secondary-dark flex items-center justify-center">
                  <Mic className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary">
                  Voice assistance
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Listen to spoken medicine guidance and ask questions by voice in your preferred regional language.
                </p>
              </Link>

              <Link
                to="/pharmacist/login"
                className="group bg-surface rounded-lg border border-outline-subtle hover:border-primary p-gutter-lg flex flex-col gap-gutter-sm h-full transition-colors"
              >
                <div className="w-11 h-11 rounded-md bg-success-container text-on-success-container flex items-center justify-center">
                  <UserCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary">
                  Pharmacist verification
                </h3>
                <p className="font-body text-body-md text-on-surface-muted">
                  Send flagged mismatches or unclear handwriting directly to a licensed pharmacist for human clinical
                  review.
                </p>
              </Link>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-section px-gutter-md md:px-gutter-lg max-w-7xl mx-auto">
          <div className="max-w-2xl mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface mb-gutter-sm">
              How MedVerify works
            </h2>
            <p className="font-body text-body-lg text-on-surface-muted">
              Three simple steps to check your medicine before taking a dose.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            <Link
              to="/scan-prescription"
              className="bg-surface-card rounded-lg border border-outline-subtle hover:border-primary p-gutter-lg shadow-sm flex flex-col gap-gutter-md transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-title text-title-md tabular-nums">
                  1
                </span>
                <Camera className="w-5 h-5 text-primary" aria-hidden="true" />
              </div>
              <h3 className="font-title text-title-lg text-on-surface">Scan your prescription</h3>
              <p className="font-body text-body-md text-on-surface-muted">
                Take a photo of your doctor&apos;s prescription. Confirm or edit the extracted medicine name and
                strength.
              </p>
            </Link>

            <Link
              to="/scan-medicine"
              className="bg-surface-card rounded-lg border border-outline-subtle hover:border-primary p-gutter-lg shadow-sm flex flex-col gap-gutter-md transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-full bg-secondary-dark text-on-secondary-dark flex items-center justify-center font-title text-title-md tabular-nums">
                  2
                </span>
                <ScanBarcode className="w-5 h-5 text-secondary-dark" aria-hidden="true" />
              </div>
              <h3 className="font-title text-title-lg text-on-surface">Scan your medicine</h3>
              <p className="font-body text-body-md text-on-surface-muted">
                Photograph the medicine strip or box so MedVerify can read its printed strength, manufacturer, and
                expiry date.
              </p>
            </Link>

            <Link
              to="/verify"
              className="bg-surface-card rounded-lg border border-outline-subtle hover:border-primary p-gutter-lg shadow-sm flex flex-col gap-gutter-md transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-full bg-success-dark text-on-success-dark flex items-center justify-center font-title text-title-md tabular-nums">
                  3
                </span>
                <ShieldCheck className="w-5 h-5 text-success-dark" aria-hidden="true" />
              </div>
              <h3 className="font-title text-title-lg text-on-surface">Compare and understand</h3>
              <p className="font-body text-body-md text-on-surface-muted">
                See side-by-side highlights, listen in your language, or request pharmacist verification if anything
                differs.
              </p>
            </Link>
          </div>
        </section>

        {/* Why MedVerify & Supported Languages */}
        <section
          id="why-medverify"
          className="py-section px-gutter-md md:px-gutter-lg bg-surface-card border-t border-outline-subtle"
        >
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Why patients &amp; families trust MedVerify
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="p-gutter-md rounded-lg bg-surface border border-outline-subtle">
                  <Globe className="w-5 h-5 text-primary mb-gutter-sm" aria-hidden="true" />
                  <h3 className="font-title text-title-md text-on-surface mb-1">Regional language support</h3>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    Native-script explanations that preserve exact medicine names and dosage numbers.
                  </p>
                </div>
                <div className="p-gutter-md rounded-lg bg-surface border border-outline-subtle">
                  <BookOpen className="w-5 h-5 text-secondary-dark mb-gutter-sm" aria-hidden="true" />
                  <h3 className="font-title text-title-md text-on-surface mb-1">Easy-to-understand info</h3>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    Plain language without confusing medical abbreviations or dense jargon.
                  </p>
                </div>
                <div className="p-gutter-md rounded-lg bg-surface border border-outline-subtle">
                  <Headphones className="w-5 h-5 text-primary mb-gutter-sm" aria-hidden="true" />
                  <h3 className="font-title text-title-md text-on-surface mb-1">Voice accessibility</h3>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    Hands-free audio playback for elderly patients and low-literacy users.
                  </p>
                </div>
                <div className="p-gutter-md rounded-lg bg-surface border border-outline-subtle">
                  <Stethoscope className="w-5 h-5 text-success-dark mb-gutter-sm" aria-hidden="true" />
                  <h3 className="font-title text-title-md text-on-surface mb-1">Human pharmacist review</h3>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    AI never guesses unclear handwriting—a licensed pharmacist steps in to confirm.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 bg-surface rounded-xl border border-outline-subtle p-gutter-lg">
              <h3 className="font-headline text-headline-sm text-on-surface mb-gutter-xs">
                Supported Indian Languages
              </h3>
              <p className="font-body text-body-md text-on-surface-muted mb-gutter-lg">
                Choose your preferred language anytime in the app.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleLanguagePick(lang.code)}
                    className={`p-3 rounded-md bg-surface-card border text-center transition-colors ${
                      language === lang.code
                        ? 'border-2 border-primary bg-primary-container/25'
                        : 'border-outline-subtle hover:border-primary'
                    }`}
                  >
                    <p className="font-title text-title-md text-on-surface">{lang.native}</p>
                    <p className="font-label text-label-sm text-on-surface-muted">{lang.label}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-section px-gutter-md md:px-gutter-lg max-w-5xl mx-auto">
          <div className="bg-primary rounded-xl p-gutter-lg md:p-gutter-xl text-on-primary flex flex-col md:flex-row items-center justify-between gap-gutter-lg shadow-md">
            <div className="flex flex-col gap-gutter-xs text-center md:text-left">
              <h2 className="font-headline text-headline-md text-on-primary">
                Ready to verify your prescription?
              </h2>
              <p className="font-body text-body-lg text-primary-container">
                Start as a patient in your language, or sign in to the pharmacist review portal.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm shrink-0">
              <Link
                to="/register"
                className="px-gutter-lg py-3 rounded-md bg-surface-card text-primary hover:bg-primary-container font-label text-label-lg transition-colors"
              >
                Create Patient Account
              </Link>
              <Link
                to="/pharmacist/login"
                className="px-gutter-lg py-3 rounded-md border border-on-primary/40 text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors"
              >
                Pharmacist Portal
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-surface-card border-t border-outline-subtle py-gutter-lg px-gutter-md md:px-gutter-lg">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-on-surface-muted text-center sm:text-left">
            MedVerify — Scan. Verify. Understand. Stay Safe. AI assistance supports but does not replace licensed
            medical advice.
          </p>
          <div className="flex items-center gap-gutter-md shrink-0">
            <Link to="/login" className="font-label text-label-md text-on-surface-muted hover:text-primary">
              Patient Login
            </Link>
            <Link
              to="/pharmacist/login"
              className="font-label text-label-md text-on-surface-muted hover:text-primary"
            >
              Pharmacist Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
