import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Volume2, VolumeX, ArrowDownCircle, Flower2, LogOut, Sparkles } from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { CharacterAvatar } from './CharacterAvatar';
import { CellMarkFooter } from './CellMarkFooter';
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
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-5 pb-7"
    >
      {/* Toppbar */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex shrink-0 items-center rounded-lg bg-white/95 px-1.5 py-0.5 shadow-sm">
            <img
              src="/cellmark-logo.png"
              alt="CellMark"
              className="h-3.5 w-auto object-contain"
            />
          </span>
          <span className="truncate font-display text-xs font-extrabold tracking-wide text-white/90 sm:text-sm">
            {t.appTitle}
          </span>
          {!isSupabaseConfigured && (
            <span className="shrink-0 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-200">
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
        className={`glass-panel card-3d relative mb-4 overflow-hidden rounded-3xl border bg-gradient-to-br p-4 ${charMeta.gradientClass} ${charMeta.borderClass}`}
      >
        <div className="flex items-center gap-3.5">
          <CharacterAvatar character={player.character} size={84} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-300">{t.readyForAdventure}</p>
            <h1 className="font-display truncate text-2xl font-black text-white">
              {player.name}
            </h1>
            <span
              className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${charMeta.badgeClass}`}
            >
              {charMeta.name[lang]} · {charMeta.role[lang]}
            </span>
          </div>
        </div>

        {/* Personliga rekord */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-2.5 text-center">
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">{t.total}</p>
            <p className="font-display text-lg font-extrabold text-amber-300">{totalScore}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-2.5 text-center">
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">{t.holeShort}</p>
            <p className="font-display text-lg font-extrabold text-emerald-300">
              {player.high_score_hole}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-2.5 text-center">
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">{t.rosesShort}</p>
            <p className="font-display text-lg font-extrabold text-rose-300">
              {player.high_score_roses}
            </p>
          </div>
        </div>
      </div>

      {/* Topplista-knapp */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onClick={() => {
          sound.tap();
          onNavigate('leaderboard');
        }}
        className="glass-button mb-5 flex w-full items-center justify-between rounded-2xl border border-amber-400/35 bg-gradient-to-r from-amber-500/20 via-fuchsia-500/15 to-purple-500/20 px-4 py-3.5 text-left"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-base font-extrabold text-white">
              {t.liveLeaderboard}
            </p>
            <p className="text-xs text-slate-300">{t.liveLeaderboardSub}</p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
          {t.live}
        </span>
      </motion.button>

      {/* Välj spel */}
      <p className="mb-2.5 px-1 text-xs font-bold tracking-wider text-slate-300 uppercase">
        {t.chooseGame}
      </p>

      <div className="flex flex-1 flex-col gap-3.5">
        {/* Spel 1 */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            sound.tap();
            onNavigate('game-hole');
          }}
          className="glass-panel card-3d group relative flex flex-1 flex-col justify-between overflow-hidden rounded-3xl border border-emerald-400/40 bg-gradient-to-br from-emerald-500/25 via-teal-600/15 to-purple-700/25 p-5 text-left"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
                <Sparkles className="h-3 w-3" /> {t.endlessFaller}
              </span>
              <h2 className="font-display mt-2 text-2xl font-black text-white">
                {t.holeTitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-200/90">
                {t.holeDesc}
              </p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300 shadow-inner">
              <ArrowDownCircle className="h-7 w-7" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs font-bold text-emerald-300">
            <span>{t.record}: {player.high_score_hole} p</span>
            <span className="rounded-xl bg-emerald-400 px-3.5 py-1.5 text-slate-950">
              {t.playNow}
            </span>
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
          className="glass-panel card-3d group relative flex flex-1 flex-col justify-between overflow-hidden rounded-3xl border border-rose-400/40 bg-gradient-to-br from-rose-600/25 via-fuchsia-600/15 to-amber-500/20 p-5 text-left"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-400/20 px-2.5 py-0.5 text-[11px] font-bold text-rose-200">
                <Sparkles className="h-3 w-3" /> {t.reaction60s}
              </span>
              <h2 className="font-display mt-2 text-2xl font-black text-white">
                {t.rosesTitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-200/90">
                {t.rosesDesc}
              </p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-400/20 text-rose-300 shadow-inner">
              <Flower2 className="h-7 w-7" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs font-bold text-rose-300">
            <span>{t.record}: {player.high_score_roses} p</span>
            <span className="rounded-xl bg-rose-500 px-3.5 py-1.5 text-white">
              {t.playNow}
            </span>
          </div>
        </motion.button>
      </div>

      <CellMarkFooter lang={lang} className="mt-4" />
    </motion.div>
  );
};
