import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { CHARACTER_LIST } from '../data/characters';
import { CharacterAvatar } from './CharacterAvatar';
import { CellMarkFooter } from './CellMarkFooter';
import { LanguageSwitcher } from './LanguageSwitcher';
import { TEXT } from '../lib/i18n';
import { sound } from '../lib/audio';
import type { CharacterId, Language } from '../types/game';

interface OnboardingScreenProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onComplete: (name: string, character: CharacterId) => Promise<void>;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  lang,
  onChangeLang,
  onComplete,
}) => {
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem('alice_draft_name') || '';
    } catch {
      return '';
    }
  });
  const [selected, setSelected] = useState<CharacterId>(() => {
    try {
      const saved = localStorage.getItem('alice_draft_character') as CharacterId | null;
      if (saved && CHARACTER_LIST.some((c) => c.id === saved)) return saved;
    } catch {
      // Ignorera
    }
    return 'alice';
  });
  const [hasChosen, setHasChosen] = useState(() => {
    try {
      const saved = localStorage.getItem('alice_draft_character');
      return Boolean(saved && CHARACTER_LIST.some((c) => c.id === saved));
    } catch {
      return false;
    }
  });
  const [isListExpanded, setIsListExpanded] = useState(() => {
    try {
      const saved = localStorage.getItem('alice_draft_character');
      return !(saved && CHARACTER_LIST.some((c) => c.id === saved));
    } catch {
      return true;
    }
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = TEXT[lang];
  const selectedMeta = CHARACTER_LIST.find((c) => c.id === selected)!;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError(t.nameError);
      return;
    }
    setError(null);
    setSubmitting(true);
    sound.tap();
    try {
      await onComplete(trimmed, selected);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.genericError);
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative z-10 mx-auto flex h-dvh w-full max-w-md flex-col px-4 pt-3 pb-4"
    >
      {/* Topp-kort: Välkomstbild som ersätts av vald karaktär när man klickar */}
      <div className="mb-3 shrink-0">
        <AnimatePresence mode="wait">
          {!hasChosen ? (
            <motion.div
              key="hero"
              initial={{ opacity: 0.7, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              className="hero-rim-glow relative overflow-hidden rounded-3xl border border-amber-300/35"
            >
              <img
                src="/wonderland-hero.jpg"
                alt="Alice i Underlandet"
                className="h-36 w-full object-cover object-center sm:h-40"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-[#060913]/35 to-transparent" />
              <div className="absolute top-2.5 right-2.5 flex items-center justify-end">
                <LanguageSwitcher lang={lang} onChange={onChangeLang} />
              </div>
              <div className="absolute right-3 bottom-2.5 left-3 text-center">
                <h1 className="font-display bg-gradient-to-r from-white via-amber-100 to-cyan-200 bg-clip-text text-xl leading-tight font-extrabold text-transparent drop-shadow sm:text-2xl">
                  {t.welcomeTitle}
                </h1>
                <p className="mt-0.5 text-xs font-semibold text-slate-200">{t.welcomeSub}</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`reveal-${selected}`}
              initial={{ opacity: 0.5, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className={`glass-panel card-3d relative overflow-hidden rounded-3xl border bg-gradient-to-br p-3.5 ${selectedMeta.gradientClass} ${selectedMeta.borderClass}`}
            >
              <div className="mb-1 flex items-center justify-end">
                <LanguageSwitcher lang={lang} onChange={onChangeLang} />
              </div>
              <div className="flex items-center gap-3.5">
                <CharacterAvatar character={selected} size={84} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-xl font-black text-white">
                    {name.trim() || (lang === 'sv' ? 'Ditt namn' : 'Your name')}
                  </p>
                  <p className="mt-0.5 font-display text-sm font-bold text-amber-200">
                    {selectedMeta.name[lang]}
                  </p>
                  <span
                    className={`mt-1.5 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${selectedMeta.badgeClass}`}
                  >
                    {t.iAm} {selectedMeta.role[lang]}
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col gap-2.5">
        {/* Kompakt namninmatning */}
        <div className="glass-panel shrink-0 rounded-2xl px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="player-name"
              className="text-[11px] font-bold tracking-wider text-emerald-300 uppercase"
            >
              {t.nameLabel}
            </label>
          </div>
          <input
            id="player-name"
            type="text"
            maxLength={40}
            value={name}
            onChange={(e) => {
              const val = e.target.value;
              setName(val);
              try {
                localStorage.setItem('alice_draft_name', val);
              } catch {
                // Ignorera
              }
              if (error) setError(null);
            }}
            placeholder={t.namePlaceholder}
            className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-sm font-medium text-white placeholder-slate-500 transition outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30"
          />
          {error && <p className="mt-1.5 text-xs font-semibold text-rose-400">{error}</p>}
        </div>

        {/* Löfteslista (fälls ihop efter val, med Ändra-knapp) */}
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="mb-1.5 flex shrink-0 items-center justify-between px-1">
            <p className="text-[11px] font-bold tracking-wider text-slate-200 uppercase">
              {t.choosePromiseLabel}
            </p>
            {hasChosen && !isListExpanded ? (
              <button
                type="button"
                onClick={() => {
                  sound.tap();
                  setIsListExpanded(true);
                }}
                className="rounded-lg border border-cyan-400/40 bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-bold text-cyan-200 transition active:scale-95"
              >
                {t.changeChoice}
              </button>
            ) : (
              <span className="text-[10px] text-slate-400">{t.choosePromiseHint}</span>
            )}
          </div>

          {hasChosen && !isListExpanded ? (
            <div className="glass-panel rounded-2xl border border-emerald-400/40 bg-white/10 p-3">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-emerald-300 bg-emerald-400 text-slate-950">
                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                </div>
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block rounded-md border px-1.5 py-0 text-[9px] font-extrabold tracking-wide uppercase ${selectedMeta.badgeClass}`}
                  >
                    {t.iAm} {selectedMeta.role[lang]}
                  </span>
                  <p className="mt-1 text-xs leading-relaxed font-medium text-slate-100">
                    “{selectedMeta.promise[lang]}”
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col gap-1.5 overflow-y-auto pr-1">
              {CHARACTER_LIST.map((char) => {
                const isSelected = hasChosen && char.id === selected;
                return (
                  <motion.button
                    key={char.id}
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    onClick={() => {
                      sound.tap();
                      setSelected(char.id);
                      setHasChosen(true);
                      setIsListExpanded(false);
                      try {
                        localStorage.setItem('alice_draft_character', char.id);
                      } catch {
                        // Ignorera
                      }
                    }}
                    className={`relative flex items-start gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-all ${
                      isSelected
                        ? `bg-white/16 ${char.borderClass} shadow-[0_0_16px_-6px_rgba(255,255,255,0.45)]`
                        : 'border-white/10 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-emerald-300 bg-emerald-400 text-slate-950'
                          : 'border-white/25 bg-slate-950/50'
                      }`}
                    >
                      {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span
                        className={`inline-block rounded-md border px-1.5 py-0 text-[9px] font-extrabold tracking-wide uppercase ${char.badgeClass}`}
                      >
                        {t.iAm} {char.role[lang]}
                      </span>
                      <p className="mt-0.5 text-[11px] leading-snug font-medium text-slate-100">
                        “{char.promise[lang]}”
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>

        {/* Startknapp */}
        <motion.button
          type="submit"
          disabled={submitting}
          whileTap={{ scale: 0.97 }}
          className="font-display flex w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 px-6 py-3 text-base font-extrabold text-slate-950 shadow-[0_12px_30px_-6px_rgba(16,185,129,0.6)] transition disabled:opacity-60"
        >
          {submitting ? t.submitting : t.enterWonderland}
          <ArrowRight className="h-5 w-5" />
        </motion.button>

        <CellMarkFooter lang={lang} className="pt-0.5" />
      </form>
    </motion.div>
  );
};
