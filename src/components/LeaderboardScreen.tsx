import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Crown, RefreshCw, Trophy } from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { fetchAllPlayers, subscribeToPlayers } from '../lib/playerService';
import { sound } from '../lib/audio';
import { CharacterAvatar } from './CharacterAvatar';
import type { LeaderboardFilter, Player } from '../types/game';

interface LeaderboardScreenProps {
  currentPlayer: Player;
  onBack: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  currentPlayer,
  onBack,
}) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [filter, setFilter] = useState<LeaderboardFilter>('total');
  const [loading, setLoading] = useState(true);

  const loadPlayers = async () => {
    const list = await fetchAllPlayers();
    setPlayers(list);
    setLoading(false);
  };

  useEffect(() => {
    loadPlayers();
    const unsub = subscribeToPlayers(() => {
      loadPlayers();
    });
    return unsub;
  }, []);

  const sortedPlayers = useMemo(() => {
    const getScore = (p: Player) => {
      if (filter === 'hole') return p.high_score_hole;
      if (filter === 'roses') return p.high_score_roses;
      return p.high_score_hole + p.high_score_roses;
    };
    return [...players].sort((a, b) => getScore(b) - getScore(a));
  }, [players, filter]);

  const getDisplayScore = (p: Player) => {
    if (filter === 'hole') return p.high_score_hole;
    if (filter === 'roses') return p.high_score_roses;
    return p.high_score_hole + p.high_score_roses;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-5 pb-8"
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            sound.tap();
            onBack();
          }}
          className="glass-button flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Meny
        </button>

        <div className="flex items-center gap-1.5">
          <Trophy className="h-5 w-5 text-amber-300" />
          <h1 className="font-display text-lg font-extrabold text-white">Topplista</h1>
        </div>

        <button
          type="button"
          onClick={() => {
            sound.tap();
            setLoading(true);
            loadPlayers();
          }}
          aria-label="Uppdatera topplista"
          className="glass-button flex h-9 w-9 items-center justify-center rounded-xl text-slate-200"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filterflikar */}
      <div className="glass-panel mb-4 grid grid-cols-3 gap-1.5 rounded-2xl p-1.5">
        {(
          [
            { id: 'total', label: 'Totalpoäng' },
            { id: 'hole', label: 'Kaninhålet' },
            { id: 'roses', label: 'Rosorna' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              sound.tap();
              setFilter(tab.id);
            }}
            className={`rounded-xl py-2 text-xs font-bold transition ${
              filter === tab.id
                ? 'bg-gradient-to-r from-fuchsia-500 to-purple-500 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto pb-4">
        {loading && players.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-300">
            Hämtar poäng från Underlandet...
          </div>
        ) : sortedPlayers.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-300">
            Inga spelare ännu. Bli den första att sätta ett rekord!
          </div>
        ) : (
          sortedPlayers.map((p, index) => {
            const isMe = p.id === currentPlayer.id;
            const meta = CHARACTERS[p.character];
            const score = getDisplayScore(p);

            return (
              <motion.div
                key={p.id}
                layout
                className={`glass-panel flex items-center gap-3 rounded-2xl border p-3 ${
                  isMe
                    ? 'border-emerald-400/60 bg-emerald-500/15'
                    : index === 0
                      ? 'border-amber-400/50 bg-amber-500/10'
                      : 'border-white/10'
                }`}
              >
                <div className="flex w-7 shrink-0 items-center justify-center font-display text-base font-black">
                  {index === 0 ? (
                    <Crown className="h-5 w-5 text-amber-300" />
                  ) : index === 1 ? (
                    <span className="text-slate-200">2</span>
                  ) : index === 2 ? (
                    <span className="text-amber-500">3</span>
                  ) : (
                    <span className="text-sm text-slate-400">{index + 1}</span>
                  )}
                </div>

                <CharacterAvatar character={p.character} size={46} animated={false} />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate font-display text-sm font-extrabold text-white">
                      {p.name}
                    </p>
                    {isMe && (
                      <span className="rounded-full bg-emerald-400/25 px-1.5 py-0.5 text-[10px] font-bold text-emerald-200">
                        Du
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-slate-300">{meta.name}</p>
                </div>

                <div className="text-right">
                  <p className="font-display text-lg font-black text-white">{score}</p>
                  <p className="text-[10px] font-semibold text-slate-400">poäng</p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
};
