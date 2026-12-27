import React from 'react';
import { sound } from '../lib/audio';
import type { Language } from '../types/game';

interface LanguageSwitcherProps {
  lang: Language;
  onChange: (lang: Language) => void;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ lang, onChange }) => {
  return (
    <div className="glass-button inline-flex items-center rounded-xl p-0.5 text-[11px] font-extrabold">
      <button
        type="button"
        onClick={() => {
          sound.tap();
          onChange('sv');
        }}
        className={`rounded-lg px-2.5 py-1 transition ${
          lang === 'sv' ? 'bg-white text-slate-950 shadow' : 'text-slate-300 hover:text-white'
        }`}
      >
        SV
      </button>
      <button
        type="button"
        onClick={() => {
          sound.tap();
          onChange('en');
        }}
        className={`rounded-lg px-2.5 py-1 transition ${
          lang === 'en' ? 'bg-white text-slate-950 shadow' : 'text-slate-300 hover:text-white'
        }`}
      >
        EN
      </button>
    </div>
  );
};
