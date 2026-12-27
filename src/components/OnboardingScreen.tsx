import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Check } from 'lucide-react';
import { CHARACTER_LIST } from '../data/characters';
import { CharacterAvatar } from './CharacterAvatar';
import { sound } from '../lib/audio';
import type { CharacterId } from '../types/game';

interface OnboardingScreenProps {
  onComplete: (name: string, character: CharacterId) => Promise<void>;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<CharacterId>('alice');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedMeta = CHARACTER_LIST.find((c) => c.id === selected)!;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Skriv minst 2 tecken för ditt förnamn eller smeknamn.');
      return;
    }
    setError(null);
    setSubmitting(true);
    sound.tap();
    try {
      await onComplete(trimmed, selected);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Något gick fel. Försök igen.');
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-6 pb-8"
    >
      {/* Välkomstheader */}
      <div className="mb-5 text-center">
        <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/35 bg-fuchsia-500/15 px-3 py-1 text-xs font-semibold tracking-wide text-fuchsia-200">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          KONFERENSRESAN
        </div>
        <h1 className="font-display bg-gradient-to-br from-white via-sky-100 to-fuchsia-200 bg-clip-text text-2xl leading-tight font-extrabold text-transparent sm:text-3xl">
          Välkommen till Underlandet.
        </h1>
        <p className="mt-1.5 text-sm font-medium text-slate-300">
          Vem är du på dagens resa?
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
        {/* Namninmatning */}
        <div className="glass-panel rounded-2xl p-4">
          <label
            htmlFor="player-name"
            className="mb-2 block text-xs font-bold tracking-wider text-emerald-300 uppercase"
          >
            Ditt förnamn / smeknamn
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
            placeholder="T.ex. Sara, Kalle eller Hatt-Proffset..."
            className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-4 py-3 text-base font-medium text-white placeholder-slate-500 transition outline-none focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-500/30"
          />
          {error && <p className="mt-2 text-xs font-semibold text-rose-400">{error}</p>}
        </div>

        {/* Vald karaktär — Stor 3D-kortpresentation */}
        <motion.div
          key={selected}
          initial={{ scale: 0.96, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className={`glass-panel card-3d relative overflow-hidden rounded-3xl border bg-gradient-to-br p-4 ${selectedMeta.gradientClass} ${selectedMeta.borderClass}`}
        >
          <div className="flex items-center gap-4">
            <div className="shrink-0">
              <CharacterAvatar character={selected} size={96} />
            </div>
            <div className="min-w-0 flex-1">
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${selectedMeta.badgeClass}`}
              >
                {selectedMeta.trait}
              </span>
              <h2 className="font-display mt-1.5 text-lg font-extrabold text-white">
                {selectedMeta.name}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-200/90">
                {selectedMeta.description}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Karaktärsväljare (5 stiliserade kort) */}
        <div>
          <p className="mb-2 px-1 text-xs font-bold tracking-wider text-slate-300 uppercase">
            Välj din karaktär (1 av 5)
          </p>
          <div className="grid grid-cols-5 gap-2">
            {CHARACTER_LIST.map((char) => {
              const isSelected = char.id === selected;
              return (
                <motion.button
                  key={char.id}
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    sound.tap();
                    setSelected(char.id);
                  }}
                  className={`relative flex flex-col items-center rounded-2xl border p-1.5 transition-all ${
                    isSelected
                      ? `bg-white/15 ${char.borderClass} shadow-[0_0_20px_-4px_rgba(255,255,255,0.45)]`
                      : 'border-white/10 bg-white/5 opacity-75 hover:opacity-100'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400 text-slate-950 shadow">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                  <CharacterAvatar character={char.id} size={48} animated={false} />
                  <span className="mt-1 line-clamp-1 w-full text-center text-[10px] font-bold text-white">
                    {char.id === 'hatter'
                      ? 'Hattmakaren'
                      : char.id === 'rabbit'
                        ? 'Kaninen'
                        : char.id === 'cheshire'
                          ? 'Cheshire'
                          : char.name}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Startknapp */}
        <motion.button
          type="submit"
          disabled={submitting}
          whileTap={{ scale: 0.97 }}
          className="font-display mt-auto flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 px-6 py-4 text-base font-extrabold text-slate-950 shadow-[0_12px_30px_-6px_rgba(16,185,129,0.6)] transition disabled:opacity-60"
        >
          {submitting ? 'Öppnar kaninhålet...' : 'Stig in i Underlandet'}
          <ArrowRight className="h-5 w-5" />
        </motion.button>
      </form>
    </motion.div>
  );
};
