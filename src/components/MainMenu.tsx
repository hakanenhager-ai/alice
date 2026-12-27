import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Volume2, VolumeX, ArrowDownCircle, Flower2, LogOut, Sparkles } from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { CharacterAvatar } from './CharacterAvatar';
import { LanguageSwitcher } from './LanguageSwitcher';
import { TEXT } from '../lib/i18n';
import { sound } from '../lib/audio';
import { isSupabaseConfigured } from '../lib/supabase';
import type { AppScreen, Language, Player } from '../types/game';

interface MainMenuProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  player: Player;
  onNavigate: (screen: AppScreen) => void;
  onSwitchPlayer: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  lang,
  onChangeLang,
  player,
  onNavigate,
  onSwitchPlayer,
}) => {
  const [muted, setMuted] = useState(sound.muted);
  const t = TEXT[lang];
  const charMeta = CHARACTERS[player.character] ?? CHARACTERS.alice;
  const totalScore = player.high_score_hole + player.high_score_roses;

  const toggleMute = () => {
    sound.muted = !sound.muted;
    setMuted(sound.muted);
    if (!sound.muted) sound.tap();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-3.5 pb-4"
    >
      {/* Toppbar */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="inline-flex shrink-0 items-center rounded-md bg-white/95 px-1.5 py-0.5 shadow-sm">
            <img
              src="/cellmark-logo.png"
              alt="CellMark"
              className="h-3 w-auto object-contain"
            />
          </span>
          <span className="truncate font-display text-[11px] font-bold tracking-wide text-slate-200 sm:text-xs">
            {t.conferenceBadge}
          </span>
          {!isSupabaseConfigured && (
            <span className="shrink-0 rounded-full border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
              {t.demoMode}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <LanguageSwitcher lang={lang} onChange={onChangeLang} />
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="glass-button flex h-8 w-8 items-center justify-center rounded-xl text-slate-200 transition active:scale-95"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              sound.tap();
              onSwitchPlayer();
            }}
            aria-label={t.switchPlayer}
            title={t.switchPlayer}
            className="glass-button flex h-8 w-8 items-center justify-center rounded-xl text-slate-200 transition active:scale-95"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Spelarprofil-kort */}
      <div
        className={`glass-panel card-3d relative mb-2.5 overflow-hidden rounded-2xl border bg-gradient-to-br p-3 ${charMeta.gradientClass} ${charMeta.borderClass}`}
      >
        <div className="flex items-center gap-3">
          <CharacterAvatar character={player.character} size={66} />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-slate-300">{t.readyForAdventure}</p>
            <h1 className="font-display truncate text-xl font-black text-white">
              {player.name}
            </h1>
            <span
              className={`mt-0.5 inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${charMeta.badgeClass}`}
            >
              {charMeta.name[lang]} · {charMeta.role[lang]}
            </span>
          </div>
        </div>

        {/* Personliga rekord */}
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          <div className="rounded-xl border border-white/10 bg-slate-950/45 py-1.5 text-center">
            <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">{t.total}</p>
            <p className="font-display text-base font-extrabold text-amber-300">{totalScore}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-950/45 py-1.5 text-center">
            <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">{t.holeShort}</p>
            <p className="font-display text-base font-extrabold text-emerald-300">
              {player.high_score_hole}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-950/45 py-1.5 text-center">
            <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">{t.rosesShort}</p>
            <p className="font-display text-base font-extrabold text-rose-300">
              {player.high_score_roses}
            </p>
          </div>
        </div>

        {/* Topplista-länk inuti översta rutan */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            sound.tap();
            onNavigate('leaderboard');
          }}
          className="mt-2.5 flex w-full items-center justify-between rounded-xl border border-amber-400/35 bg-slate-950/55 px-3 py-2 text-left transition hover:bg-slate-950/75"
        >
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-300" />
            <span className="font-display text-sm font-extrabold text-white">
              {t.liveLeaderboard}
            </span>
          </div>
          <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
            {t.live}
          </span>
        </motion.button>
      </div>

      {/* Välj spel */}
      <p className="mb-1.5 px-1 text-[11px] font-bold tracking-wider text-slate-300 uppercase">
        {t.chooseGame}
      </p>

      <div className="flex flex-col gap-2">
        {/* Spel 1 */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            sound.tap();
            onNavigate('game-hole');
          }}
          className="glass-panel card-3d group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-emerald-500/25 via-teal-600/15 to-purple-700/25 p-3 text-left"
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[9px] font-bold text-emerald-200">
                  <Sparkles className="h-2.5 w-2.5" /> {t.endlessFaller}
                </span>
                <span className="text-[10px] font-bold text-emerald-300">
                  {t.record}: {player.high_score_hole} p
                </span>
              </div>
              <h2 className="font-display mt-1 text-base font-black text-white sm:text-lg">
                {t.holeTitle}
              </h2>
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-tight text-slate-200/90">
                {t.holeDesc}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300 shadow-inner">
                <ArrowDownCircle className="h-5 w-5" />
              </div>
              <span className="rounded-lg bg-emerald-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950">
                {t.playNow}
              </span>
            </div>
          </div>
        </motion.button>

        {/* Spel 2 */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            sound.tap();
            onNavigate('game-roses');
          }}
          className="glass-panel card-3d group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-rose-400/40 bg-gradient-to-br from-rose-600/25 via-fuchsia-600/15 to-amber-500/20 p-3 text-left"
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-400/20 px-2 py-0.5 text-[9px] font-bold text-rose-200">
                  <Sparkles className="h-2.5 w-2.5" /> {t.reaction60s}
                </span>
                <span className="text-[10px] font-bold text-rose-300">
                  {t.record}: {player.high_score_roses} p
                </span>
              </div>
              <h2 className="font-display mt-1 text-base font-black text-white sm:text-lg">
                {t.rosesTitle}
              </h2>
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-tight text-slate-200/90">
                {t.rosesDesc}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-400/20 text-rose-300 shadow-inner">
                <Flower2 className="h-5 w-5" />
              </div>
              <span className="rounded-lg bg-rose-500 px-2.5 py-1 text-[11px] font-extrabold text-white">
                {t.playNow}
              </span>
            </div>
          </div>
        </motion.button>
      </div>
    </motion.div>
  );
};
