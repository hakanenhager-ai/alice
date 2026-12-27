import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Check } from 'lucide-react';
import { CHARACTER_LIST } from '../data/characters';
import { CharacterAvatar } from './CharacterAvatar';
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
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<CharacterId>('alice');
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
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-4 pb-8"
    >
      {/* Välkomstbild + header */}
      <div className="hero-rim-glow relative mb-4 overflow-hidden rounded-3xl border border-amber-300/35">
        <img
          src="/wonderland-hero.jpg"
          alt="Alice i Underlandet"
          className="h-44 w-full object-cover object-center sm:h-48"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-[#060913]/40 to-transparent" />
        <div className="absolute top-3 right-3 left-3 flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/40 bg-slate-950/65 px-3 py-1 text-[11px] font-semibold tracking-wide text-cyan-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            {t.conferenceBadge}
          </div>
          <LanguageSwitcher lang={lang} onChange={onChangeLang} />
        </div>
        <div className="absolute right-4 bottom-3 left-4 text-center">
          <h1 className="font-display bg-gradient-to-r from-white via-amber-100 to-cyan-200 bg-clip-text text-2xl leading-tight font-extrabold text-transparent drop-shadow sm:text-3xl">
            {t.welcomeTitle}
          </h1>
          <p className="mt-0.5 text-xs font-semibold text-slate-200 sm:text-sm">{t.welcomeSub}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-3.5">
        {/* Namninmatning */}
        <div className="glass-panel rounded-2xl p-3.5">
          <label
            htmlFor="player-name"
            className="mb-1.5 block text-xs font-bold tracking-wider text-emerald-300 uppercase"
          >
            {t.nameLabel}
          </label>
          <input
            id="player-name"
            type="text"
            maxLength={22}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder={t.namePlaceholder}
            className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 py-2.5 text-base font-medium text-white placeholder-slate-500 transition outline-none focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-500/30"
          />
          {error && <p className="mt-2 text-xs font-semibold text-rose-400">{error}</p>}
        </div>

        {/* Välj löfte -> avslöjar karaktär */}
        <div>
          <div className="mb-2 flex items-baseline justify-between px-1">
            <p className="text-xs font-bold tracking-wider text-slate-200 uppercase">
              {t.choosePromiseLabel}
            </p>
            <span className="text-[11px] text-slate-400">{t.choosePromiseHint}</span>
          </div>

          <div className="flex max-h-60 flex-col gap-2 overflow-y-auto pr-1">
            {CHARACTER_LIST.map((char) => {
              const isSelected = char.id === selected;
              return (
                <motion.button
                  key={char.id}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    sound.tap();
                    setSelected(char.id);
                  }}
                  className={`relative flex items-start gap-3 rounded-2xl border p-3 text-left transition-all ${
                    isSelected
                      ? `bg-white/15 ${char.borderClass} shadow-[0_0_20px_-6px_rgba(255,255,255,0.4)]`
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      isSelected
                        ? 'border-emerald-300 bg-emerald-400 text-slate-950'
                        : 'border-white/25 bg-slate-950/50'
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-extrabold tracking-wide uppercase ${char.badgeClass}`}
                    >
                      {t.iAm} {char.role[lang]}
                    </span>
                    <p className="mt-1.5 text-xs leading-relaxed font-medium text-slate-100">
                      “{char.promise[lang]}”
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Avslöjad karaktär — ren presentation med spelarnamn + karaktärsnamn */}
        <motion.div
          key={selected}
          initial={{ scale: 0.96, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className={`glass-panel card-3d relative overflow-hidden rounded-3xl border bg-gradient-to-br p-4 ${selectedMeta.gradientClass} ${selectedMeta.borderClass}`}
        >
          <div className="flex items-center gap-4">
            <div className="shrink-0">
              <CharacterAvatar character={selected} size={86} />
            </div>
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

        {/* Startknapp */}
        <motion.button
          type="submit"
          disabled={submitting}
          whileTap={{ scale: 0.97 }}
          className="font-display mt-auto flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 px-6 py-3.5 text-base font-extrabold text-slate-950 shadow-[0_12px_30px_-6px_rgba(16,185,129,0.6)] transition disabled:opacity-60"
        >
          {submitting ? t.submitting : t.enterWonderland}
          <ArrowRight className="h-5 w-5" />
        </motion.button>
      </form>
    </motion.div>
  );
};
