import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, BarChart3, Users, RefreshCw } from 'lucide-react';
import { CHARACTER_LIST } from '../data/characters';
import { fetchAllPlayers, subscribeToPlayers } from '../lib/playerService';
import { isSupabaseConfigured } from '../lib/supabase';
import { TEXT } from '../lib/i18n';
import { CharacterAvatar } from './CharacterAvatar';
import { CellMarkFooter } from './CellMarkFooter';
import { LanguageSwitcher } from './LanguageSwitcher';
import type { Language, Player } from '../types/game';

interface AdminScreenProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onBackToApp: () => void;
}

export const AdminScreen: React.FC<AdminScreenProps> = ({
  lang,
  onChangeLang,
  onBackToApp,
}) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const t = TEXT[lang];

  const load = async () => {
    const data = await fetchAllPlayers();
    setPlayers(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const unsub = subscribeToPlayers(() => {
      load();
    });
    return unsub;
  }, []);

  const stats = useMemo(() => {
    const total = players.length;
    return CHARACTER_LIST.map((char) => {
      const count = players.filter((p) => p.character === char.id).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return {
        ...char,
        count,
        pct,
      };
    }).sort((a, b) => b.pct - a.pct);
  }, [players]);

  const topTotal = useMemo(() => {
    return [...players]
      .sort(
        (a, b) =>
          b.high_score_hole + b.high_score_roses - (a.high_score_hole + a.high_score_roses)
      )
      .slice(0, 5);
  }, [players]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 pt-6 pb-10"
    >
      <div className="mb-5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToApp}
          className="glass-button flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.backToGame}
        </button>

        <div className="flex items-center gap-1.5">
          <BarChart3 className="h-5 w-5 text-emerald-300" />
          <h1 className="font-display text-base font-extrabold text-white sm:text-lg">
            {t.adminTitle}
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          <LanguageSwitcher lang={lang} onChange={onChangeLang} />
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              load();
            }}
            className="glass-button flex h-8 w-8 items-center justify-center rounded-xl text-slate-200"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {!isSupabaseConfigured && (
        <div className="mb-4 rounded-2xl border border-amber-400/40 bg-amber-500/15 p-3 text-xs text-amber-200">
          {t.demoMode}: <code className="font-bold">VITE_SUPABASE_URL</code> /{' '}
          <code className="font-bold">VITE_SUPABASE_ANON_KEY</code>
        </div>
      )}

      {/* Antal deltagare */}
      <div className="glass-panel mb-5 flex items-center justify-between rounded-3xl p-5">
        <div>
          <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">
            {t.registeredPlayers}
          </p>
          <p className="font-display mt-1 text-4xl font-black text-white">{players.length}</p>
        </div>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300">
          <Users className="h-7 w-7" />
        </div>
      </div>

      {/* Karaktärsfördelning */}
      <div className="glass-panel mb-5 rounded-3xl p-5">
        <h2 className="font-display mb-4 text-base font-extrabold text-white">
          {t.characterBreakdown}
        </h2>
        <div className="flex flex-col gap-3.5">
          {stats.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <CharacterAvatar character={item.id} size={42} animated={false} />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-baseline justify-between">
                  <span className="truncate text-sm font-bold text-white">
                    {item.pct}% {item.pluralName[lang]}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    {item.count}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900/80">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.pct}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{
                      background: `linear-gradient(90deg, ${item.primaryColor}, ${item.accentColor})`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Snabb översikt topp 5 */}
      <div className="glass-panel rounded-3xl p-5">
        <h2 className="font-display mb-3 text-base font-extrabold text-white">
          {t.top5Now}
        </h2>
        <div className="flex flex-col gap-2">
          {topTotal.map((p, idx) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-xl bg-slate-950/50 px-3 py-2 text-sm"
            >
              <span className="font-semibold text-slate-200">
                {idx + 1}. {p.name}
              </span>
              <span className="font-display font-extrabold text-amber-300">
                {p.high_score_hole + p.high_score_roses} p
              </span>
            </div>
          ))}
        </div>
      </div>

      <CellMarkFooter lang={lang} className="mt-auto pt-4" />
    </motion.div>
  );
};
