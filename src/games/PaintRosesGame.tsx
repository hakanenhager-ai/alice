import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Flame, RotateCcw, Sparkles, Timer, Trophy } from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { CellMarkFooter } from '../components/CellMarkFooter';
import { TEXT } from '../lib/i18n';
import { sound } from '../lib/audio';
import { updatePlayerScore } from '../lib/playerService';
import type { Language, Player } from '../types/game';

interface PaintRosesGameProps {
  lang: Language;
  player: Player;
  onPlayerUpdated: (player: Player) => void;
  onExit: () => void;
}

type SlotItemType = 'empty' | 'white_rose' | 'painted_red' | 'black_rose' | 'watch';

interface BushSlot {
  id: number;
  type: SlotItemType;
  expiresAt: number;
  splashId: number;
}

interface TapBurst {
  id: number;
  slotId: number;
  text: string;
  color: string;
  particles: { dx: number; dy: number; color: string }[];
}

const INITIAL_SLOTS: BushSlot[] = Array.from({ length: 9 }, (_, i) => ({
  id: i,
  type: 'empty',
  expiresAt: 0,
  splashId: 0,
}));

export const PaintRosesGame: React.FC<PaintRosesGameProps> = ({
  lang,
  player,
  onPlayerUpdated,
  onExit,
}) => {
  const t = TEXT[lang];
  const [slots, setSlots] = useState<BushSlot[]>(INITIAL_SLOTS);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [combo, setCombo] = useState(0);
  const [feverLeft, setFeverLeft] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bursts, setBursts] = useState<TapBurst[]>([]);
  const [runId, setRunId] = useState(0);

  const charMeta = CHARACTERS[player.character];
  const scoreRef = useRef(0);
  const feverRef = useRef(0);
  const comboRef = useRef(0);
  const gameOverRef = useRef(false);
  const burstIdRef = useRef(1);

  useEffect(() => {
    scoreRef.current = 0;
    feverRef.current = 0;
    comboRef.current = 0;
    gameOverRef.current = false;

    setSlots(INITIAL_SLOTS);
    setScore(0);
    setTimeLeft(60);
    setCombo(0);
    setFeverLeft(0);
    setGameOver(false);
    setIsNewRecord(false);

    // 1-sekunds nedräkning + fever-timer
    const secInterval = window.setInterval(() => {
      if (gameOverRef.current) return;

      if (feverRef.current > 0) {
        feverRef.current = Math.max(0, feverRef.current - 1);
        setFeverLeft(feverRef.current);
      }

      setTimeLeft((prev) => {
        if (prev <= 1) {
          gameOverRef.current = true;
          setGameOver(true);
          sound.gameOver();
          updatePlayerScore(player, 'roses', scoreRef.current).then(
            ({ player: updated, isNewRecord: rec }) => {
              onPlayerUpdated(updated);
              setIsNewRecord(rec);
            }
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Spawna rosor & objekt var 320ms
    const spawnInterval = window.setInterval(() => {
      if (gameOverRef.current) return;
      const now = Date.now();

      setSlots((prev) => {
        const next = prev.map((s) =>
          s.type !== 'empty' && s.expiresAt <= now
            ? { ...s, type: 'empty' as SlotItemType, expiresAt: 0 }
            : s
        );

        const activeCount = next.filter((s) => s.type !== 'empty' && s.type !== 'painted_red').length;
        if (activeCount >= 4) return next;

        const emptySlots = next.filter((s) => s.type === 'empty');
        if (emptySlots.length === 0) return next;

        const target = emptySlots[Math.floor(Math.random() * emptySlots.length)];
        const roll = Math.random();

        let newType: SlotItemType = 'white_rose';
        let duration = 1550;

        if (roll < 0.08) {
          newType = 'watch';
          duration = 1250;
        } else if (roll < 0.27) {
          newType = 'black_rose';
          duration = 1650;
        } else {
          newType = 'white_rose';
          duration = feverRef.current > 0 ? 1400 : 1650;
        }

        return next.map((s) =>
          s.id === target.id
            ? { ...s, type: newType, expiresAt: now + duration }
            : s
        );
      });
    }, 320);

    return () => {
      clearInterval(secInterval);
      clearInterval(spawnInterval);
    };
  }, [runId]);

  const spawnBurst = (slotId: number, text: string, color: string) => {
    const id = burstIdRef.current++;
    const particles = Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
      const dist = 24 + Math.random() * 20;
      const pColor = charMeta.particleColors[i % charMeta.particleColors.length];
      return {
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist,
        color: pColor,
      };
    });

    setBursts((prev) => [...prev.slice(-10), { id, slotId, text, color, particles }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 650);
  };

  const handleTapSlot = (slot: BushSlot) => {
    if (gameOverRef.current) return;
    const now = Date.now();

    if (slot.type === 'white_rose') {
      const isFever = feverRef.current > 0;
      const pts = isFever ? 20 : 10;
      scoreRef.current += pts;
      setScore(scoreRef.current);

      comboRef.current += 1;
      if (comboRef.current >= 5 && feverRef.current === 0) {
        feverRef.current = 5;
        setFeverLeft(5);
        comboRef.current = 0;
        sound.feverStart();
        spawnBurst(slot.id, `FEVER! +${pts}`, '#fde047');
      } else {
        sound.paintRose(isFever);
        spawnBurst(slot.id, `+${pts}`, isFever ? '#fde047' : '#fda4af');
      }
      setCombo(comboRef.current);

      setSlots((prev) =>
        prev.map((s) =>
          s.id === slot.id
            ? { ...s, type: 'painted_red', expiresAt: now + 380, splashId: s.splashId + 1 }
            : s
        )
      );
    } else if (slot.type === 'black_rose') {
      scoreRef.current = Math.max(0, scoreRef.current - 20);
      setScore(scoreRef.current);
      comboRef.current = 0;
      setCombo(0);
      sound.hitBad();
      setShaking(true);
      window.setTimeout(() => setShaking(false), 320);
      spawnBurst(slot.id, '-20', '#ef4444');

      setSlots((prev) =>
        prev.map((s) =>
          s.id === slot.id ? { ...s, type: 'empty', expiresAt: 0 } : s
        )
      );
    } else if (slot.type === 'watch') {
      sound.powerUp('time');
      setTimeLeft((tLeft) => tLeft + 5);
      spawnBurst(slot.id, `+5 ${t.secShort}`, '#fbbf24');

      setSlots((prev) =>
        prev.map((s) =>
          s.id === slot.id ? { ...s, type: 'empty', expiresAt: 0 } : s
        )
      );
    } else if (slot.type === 'empty') {
      // Miss bryter kombo
      if (comboRef.current > 0) {
        comboRef.current = 0;
        setCombo(0);
      }
    }
  };

  const handleReplay = () => {
    sound.tap();
    setRunId((r) => r + 1);
  };

  return (
    <motion.div
      animate={shaking ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
      transition={{ duration: 0.3 }}
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-4 pb-6 select-none"
    >
      {/* Topp HUD */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            sound.tap();
            onExit();
          }}
          className="glass-button flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.menu}
        </button>

        <div className="glass-panel flex items-center gap-2 rounded-2xl px-3.5 py-1.5">
          <Timer className={`h-4 w-4 ${timeLeft <= 10 ? 'animate-pulse text-rose-400' : 'text-amber-300'}`} />
          <span className={`font-display text-lg font-black ${timeLeft <= 10 ? 'text-rose-400' : 'text-white'}`}>
            {timeLeft}s
          </span>
        </div>

        <div className="glass-panel rounded-2xl px-3.5 py-1.5 text-right">
          <span className="font-display text-lg font-black text-rose-300">{score} p</span>
        </div>
      </div>

      {/* Fever & Kombo-indikator */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <div
          className={`flex flex-1 items-center justify-between rounded-2xl border px-3.5 py-2 transition ${
            feverLeft > 0
              ? 'border-amber-400/70 bg-gradient-to-r from-amber-500/30 via-rose-500/25 to-fuchsia-500/30 shadow-[0_0_24px_-4px_rgba(251,191,36,0.65)]'
              : 'border-white/10 bg-white/5'
          }`}
        >
          <div className="flex items-center gap-2">
            <Flame className={`h-4 w-4 ${feverLeft > 0 ? 'animate-bounce text-amber-300' : 'text-slate-400'}`} />
            <span className="font-display text-xs font-extrabold tracking-wide uppercase">
              {feverLeft > 0 ? `${t.feverMode} (${feverLeft}s)` : `${t.comboToFever}: ${combo}/5`}
            </span>
          </div>
          {feverLeft === 0 && (
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={`h-2 w-2 rounded-full ${
                    i < combo ? 'bg-rose-400 shadow-[0_0_8px_#fb7185]' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3x3 Rosenbuske-rutnät som fyller upp hela ytan */}
      <div
        className={`glass-panel relative grid flex-1 grid-cols-3 grid-rows-3 gap-2.5 rounded-3xl border p-2.5 transition-all ${
          feverLeft > 0 ? 'border-amber-400/60 shadow-[0_0_35px_-8px_rgba(251,191,36,0.45)]' : 'border-emerald-400/25'
        }`}
      >
        {slots.map((slot) => {
          const slotBursts = bursts.filter((b) => b.slotId === slot.id);

          return (
            <button
              key={slot.id}
              type="button"
              onPointerDown={() => handleTapSlot(slot)}
              className="relative flex h-full w-full items-center justify-center overflow-visible rounded-2xl border border-emerald-400/25 bg-gradient-to-b from-emerald-900/55 to-emerald-950/85 shadow-inner transition active:scale-95"
            >
              {/* Buskblad-bakgrund */}
              <div className="pointer-events-none absolute inset-2 rounded-xl bg-[radial-gradient(circle_at_30%_30%,rgba(52,211,153,0.22),transparent_70%)]" />

              <AnimatePresence mode="popLayout">
                {slot.type === 'white_rose' && (
                  <motion.div
                    key="white"
                    initial={{ scale: 0.2, opacity: 0, rotate: -12 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                    className="pointer-events-none relative flex aspect-square w-[78%] max-h-[82%] items-center justify-center"
                  >
                    <div className="h-full w-full overflow-hidden rounded-full border-2 border-white/90 shadow-[0_0_20px_rgba(255,255,255,0.55)]">
                      <img
                        src="/items/white-rose.jpg"
                        alt="Vit ros"
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  </motion.div>
                )}

                {slot.type === 'painted_red' && (
                  <motion.div
                    key={`red-${slot.splashId}`}
                    initial={{ scale: 0.75 }}
                    animate={{ scale: 1.08 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="pointer-events-none relative flex aspect-square w-[82%] max-h-[86%] items-center justify-center"
                  >
                    <div className="h-full w-full overflow-hidden rounded-full border-2 border-rose-300 shadow-[0_0_24px_rgba(244,63,94,0.85)]">
                      <img
                        src="/items/red-rose.jpg"
                        alt="Röd ros"
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  </motion.div>
                )}

                {slot.type === 'black_rose' && (
                  <motion.div
                    key="black"
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    className="pointer-events-none relative flex aspect-square w-[78%] max-h-[82%] items-center justify-center"
                  >
                    <div className="h-full w-full overflow-hidden rounded-full border-2 border-red-500 shadow-[0_0_22px_rgba(220,38,38,0.8)]">
                      <img
                        src="/items/black-rose.jpg"
                        alt="Taggros"
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  </motion.div>
                )}

                {slot.type === 'watch' && (
                  <motion.div
                    key="watch"
                    initial={{ scale: 0.2, opacity: 0, rotate: 18 }}
                    animate={{ scale: 1.05, opacity: 1, rotate: [0, -6, 6, 0] }}
                    exit={{ scale: 0.3, opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="pointer-events-none relative flex aspect-square w-[76%] max-h-[80%] items-center justify-center"
                  >
                    <div className="h-full w-full overflow-hidden rounded-full border-2 border-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.85)]">
                      <img
                        src="/items/watch.jpg"
                        alt="Fickur"
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Karaktärsbaserade partiklar + poängtext */}
              {slotBursts.map((b) => (
                <div key={b.id} className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                  {b.particles.map((pt, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                      animate={{ x: pt.dx, y: pt.dy, scale: 0.2, opacity: 0 }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className="absolute h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: pt.color, boxShadow: `0 0 8px ${pt.color}` }}
                    />
                  ))}
                  <motion.span
                    initial={{ y: 0, opacity: 1, scale: 0.9 }}
                    animate={{ y: -28, opacity: 0, scale: 1.15 }}
                    transition={{ duration: 0.55 }}
                    className="font-display text-sm font-black drop-shadow"
                    style={{ color: b.color }}
                  >
                    {b.text}
                  </motion.span>
                </div>
              ))}
            </button>
          );
        })}
      </div>

      {/* Snabb legend + CellMark footer */}
      <div className="mt-2.5 flex items-center justify-around text-[11px] font-semibold text-slate-300">
        <span>{t.rosesLegendWhite}</span>
        <span>{t.rosesLegendBlack}</span>
        <span>{t.rosesLegendWatch}</span>
      </div>
      <CellMarkFooter lang={lang} />

      {/* Game Over Modal */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-5 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-panel w-full max-w-sm rounded-3xl border border-rose-400/40 p-6 text-center"
            >
              {isNewRecord && (
                <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.newRecord}
                </div>
              )}

              <h2 className="font-display text-2xl font-black text-white">{t.timeUpTitle}</h2>
              <p className="mt-1 text-xs text-slate-300">
                {t.timeUpSub} {player.name}.
              </p>

              <div className="my-5 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">{t.yourScore}</p>
                <p className="font-display mt-1 text-4xl font-black text-rose-300">{score}</p>
                <div className="mt-2 flex items-center justify-center gap-1.5 text-xs text-amber-300">
                  <Trophy className="h-3.5 w-3.5" />
                  <span>{t.best}: {Math.max(player.high_score_roses, score)} p</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="font-display flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-fuchsia-500 py-3.5 text-base font-extrabold text-white shadow-lg active:scale-97"
                >
                  <RotateCcw className="h-5 w-5" />
                  {t.playAgain}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.tap();
                    onExit();
                  }}
                  className="glass-button w-full rounded-2xl py-3 text-sm font-bold text-white"
                >
                  {t.toMainMenu}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
