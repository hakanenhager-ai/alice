import React from 'react';
import { TEXT } from '../lib/i18n';
import type { Language } from '../types/game';

interface CellMarkFooterProps {
  lang: Language;
  className?: string;
}

export const CellMarkFooter: React.FC<CellMarkFooterProps> = ({ lang, className = '' }) => {
  return (
    <div className={`flex items-center justify-center gap-2 pt-2 opacity-85 ${className}`}>
      <span className="inline-flex items-center rounded-md bg-white/95 px-1.5 py-0.5 shadow-sm">
        <img
          src="/cellmark-logo.png"
          alt="CellMark"
          className="h-3 w-auto object-contain"
        />
      </span>
      <span className="text-[11px] font-bold tracking-wide text-slate-300">
        {TEXT[lang].conferenceBadge}
      </span>
    </div>
  );
};
