import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Languages, Search, CheckCircle2, Circle } from 'lucide-react';
import { MedVerifyLogo } from '../components/MedVerifyLogo';
import { LANGUAGES, translations } from '../i18n/translations';
import { useMedVerify } from '../context/MedVerifyContext';

export default function LanguageSelectionPage() {
  const { language, setLanguage, languageMeta, t } = useMedVerify();
  const [query, setQuery] = useState('');

  const filtered = LANGUAGES.filter((lang) =>
    `${lang.native} ${lang.label} ${lang.display}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  const previewText = translations[language]?.explanation?.sampleNotice || translations.en.explanation.sampleNotice;

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="bg-surface-card border-b border-outline-subtle">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-gutter-sm">
            <MedVerifyLogo size={32} showBadge={false} />
            <span className="font-title text-title-md text-on-surface">MedVerify</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-on-surface-muted hover:text-primary font-label text-label-md transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.common.backHome}</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-md md:px-gutter-lg py-section flex flex-col gap-gutter-lg">
        <div className="text-center max-w-xl mx-auto flex flex-col gap-gutter-sm">
          <span className="inline-flex items-center gap-1.5 self-center px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
            <Languages className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Step 1 of 2 • Language Preference</span>
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Choose your preferred language
          </h1>
          <p className="font-body text-body-lg text-on-surface-muted">
            All navigation, medicine instructions, voice guidance, and safety warnings will appear in your selected
            language.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-md w-full mx-auto">
          <label className="relative flex items-center">
            <span className="sr-only">Search language</span>
            <Search
              className="w-4 h-4 text-on-surface-subtle absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search English, ಕನ್ನಡ, हिन्दी, தமிழ்..."
              className="w-full pl-10 pr-gutter-md py-3 rounded-md bg-surface-card text-on-surface border border-outline focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-on-surface-subtle font-body text-body-md"
            />
          </label>
        </div>

        {/* Selected Indicator */}
        <div className="bg-primary-container/60 border border-primary-border rounded-lg p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <CheckCircle2 className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
            <span className="font-body text-body-md text-on-primary-container">
              Selected language: <strong className="font-semibold">{languageMeta.display}</strong>
            </span>
          </div>
          <span className="font-label text-label-sm text-primary">Saved to your profile settings</span>
        </div>

        {/* 8 Language Cards */}
        {filtered.length === 0 ? (
          <div className="bg-surface-card rounded-lg border border-outline-subtle p-gutter-xl text-center text-on-surface-muted font-body text-body-md">
            No languages match &ldquo;{query}&rdquo;. Clear search to view all 8 supported languages.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {filtered.map((lang) => {
              const selected = lang.code === language;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`text-left rounded-lg p-gutter-lg transition-colors flex items-start justify-between gap-gutter-sm cursor-pointer ${
                    selected
                      ? 'border-2 border-primary bg-primary-container/25'
                      : 'bg-surface-card border border-outline-subtle hover:border-primary'
                  }`}
                >
                  <div>
                    <p className="font-title text-title-lg text-on-surface">{lang.native}</p>
                    <p className="font-body text-body-sm text-on-surface-muted">{lang.label}</p>
                  </div>
                  {selected ? (
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-5 h-5 text-outline shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Native Script Preview */}
        <div className="bg-surface-card rounded-lg border border-outline-subtle p-gutter-lg flex flex-col gap-gutter-sm">
          <p className="font-label text-label-md text-on-surface-muted">Sample Safety Notice Preview</p>
          <p className="font-body text-body-lg text-on-surface">{previewText}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm">
          <Link to="/login" className="font-label text-label-lg text-primary hover:underline">
            Already have an account? Login
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover transition-colors shadow-sm"
          >
            <span className="font-label text-label-lg">Continue to MedVerify</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </main>
    </div>
  );
}
