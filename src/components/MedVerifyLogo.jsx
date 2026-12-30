import React from 'react';

export function MedVerifyLogo({ size = 34, showBadge = true }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="10" fill="#1769AA" />
      {showBadge && (
        <path
          d="M15 8H21V15H28V21H21V28H15V21H8V15H15V8Z"
          fill="#FFFFFF"
          fillOpacity="0.22"
        />
      )}
      <path
        d="M15.5 9.5H20.5V15.5H26.5V20.5H20.5V26.5H15.5V20.5H9.5V15.5H15.5V9.5Z"
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
      <circle cx="26" cy="26" r="7" fill="#19A7A0" stroke="#FFFFFF" strokeWidth="1.5" />
      <path
        d="M23 26L25 28L29.5 23.5"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
