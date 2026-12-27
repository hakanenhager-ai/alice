import React from 'react';
import { sound } from '../lib/audio';
import type { Language } from '../types/game';

interface LanguageSwitcherProps {
  lang: Language;
  onChange: (lang: Language) => void;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ lang, onChange }) => {
  return (
    <div className="glass-button inline-flex items-center gap-0.5 rounded-xl p-0.5">
      <button
        type="button"
        aria-label="Svenska"
        title="Svenska"
        onClick={() => {
          sound.tap();
          onChange('sv');
        }}
        className={`flex h-7 w-8 items-center justify-center rounded-lg transition ${
          lang === 'sv'
            ? 'bg-white/95 shadow ring-1 ring-white'
            : 'opacity-60 hover:opacity-100'
        }`}
      >
        <svg viewBox="0 0 24 16" className="h-3.5 w-5 rounded-[2px] shadow-xs">
          <rect width="24" height="16" fill="#006AA7" />
          <rect x="7" width="3.2" height="16" fill="#FECC00" />
          <rect y="6.4" width="24" height="3.2" fill="#FECC00" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="English (US)"
        title="English (US)"
        onClick={() => {
          sound.tap();
          onChange('en');
        }}
        className={`flex h-7 w-8 items-center justify-center rounded-lg transition ${
          lang === 'en'
            ? 'bg-white/95 shadow ring-1 ring-white'
            : 'opacity-60 hover:opacity-100'
        }`}
      >
        <svg viewBox="0 0 24 16" className="h-3.5 w-5 rounded-[2px] shadow-xs">
          <rect width="24" height="16" fill="#B22234" />
          <rect y="1.23" width="24" height="1.23" fill="#FFFFFF" />
          <rect y="3.69" width="24" height="1.23" fill="#FFFFFF" />
          <rect y="6.15" width="24" height="1.23" fill="#FFFFFF" />
          <rect y="8.62" width="24" height="1.23" fill="#FFFFFF" />
          <rect y="11.08" width="24" height="1.23" fill="#FFFFFF" />
          <rect y="13.54" width="24" height="1.23" fill="#FFFFFF" />
          <rect width="10.5" height="8.62" fill="#3C3B6E" />
          <circle cx="2.2" cy="2" r="0.6" fill="#FFFFFF" />
          <circle cx="5.2" cy="2" r="0.6" fill="#FFFFFF" />
          <circle cx="8.2" cy="2" r="0.6" fill="#FFFFFF" />
          <circle cx="3.7" cy="4.2" r="0.6" fill="#FFFFFF" />
          <circle cx="6.7" cy="4.2" r="0.6" fill="#FFFFFF" />
          <circle cx="2.2" cy="6.4" r="0.6" fill="#FFFFFF" />
          <circle cx="5.2" cy="6.4" r="0.6" fill="#FFFFFF" />
          <circle cx="8.2" cy="6.4" r="0.6" fill="#FFFFFF" />
        </svg>
      </button>
    </div>
  );
};
