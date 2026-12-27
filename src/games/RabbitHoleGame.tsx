import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Trophy, Sparkles } from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { CellMarkFooter } from '../components/CellMarkFooter';
import { TEXT } from '../lib/i18n';
import { sound } from '../lib/audio';
import { updatePlayerScore } from '../lib/playerService';
import type { Language, Player } from '../types/game';

interface RabbitHoleGameProps {
  lang: Language;
  player: Player;
  onPlayerUpdated: (player: Player) => void;
  onExit: () => void;
}

type EntityKind =
  | 'key'
  | 'teacup'
  | 'card'
  | 'furniture'
  | 'soldier'
  | 'drink'
  | 'eat'
  | 'hatter_cup';

interface GameEntity {
  id: number;
  kind: EntityKind;
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export const RabbitHoleGame: React.FC<RabbitHoleGameProps> = ({
  lang,
  player,
  onPlayerUpdated,
  onExit,
}) => {
  const t = TEXT[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [activeEffects, setActiveEffects] = useState<{
    shrink: number;
    giant: number;
    reverse: number;
  }>({ shrink: 0, giant: 0, reverse: 0 });
  const [runId, setRunId] = useState(0);

  const charMeta = CHARACTERS[player.character] ?? CHARACTERS.alice;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let isRunning = true;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const avatarImg = new Image();
    avatarImg.src = `/avatars/${player.character}.jpg`;

    const itemSpriteSrc: Record<EntityKind, string> = {
      key: '/items/key.jpg',
      teacup: '/items/teacup.jpg',
      card: '/items/card.jpg',
      drink: '/items/drink-me.jpg',
      eat: '/items/eat-me.jpg',
      hatter_cup: '/items/hatter-cup.jpg',
      furniture: '/items/furniture.jpg',
      soldier: '/items/soldier.jpg',
    };

    const itemGlowColor: Record<EntityKind, string> = {
      key: '#fbbf24',
      teacup: '#34d399',
      card: '#f43f5e',
      drink: '#38bdf8',
      eat: '#f472b6',
      hatter_cup: '#c084fc',
      furniture: '#fb923c',
      soldier: '#ef4444',
    };

    const itemImages: Partial<Record<EntityKind, HTMLImageElement>> = {};
    (Object.keys(itemSpriteSrc) as EntityKind[]).forEach((k) => {
      const img = new Image();
      img.src = itemSpriteSrc[k];
      itemImages[k] = img;
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Speltillstånd
    let playerX = width / 2;
    let playerY = Math.max(135, height * 0.22);
    let targetDir = 0; // -1 vänster, 1 höger
    let pointerActive = false;
    let lastPointerX: number | null = null;

    let currentScore = 0;
    let distanceAcc = 0;
    let elapsed = 0;
    let spawnTimer = 0;
    let nextId = 1;
    let shakeTime = 0;

    let shrinkTimer = 0;
    let giantTimer = 0;
    let reverseTimer = 0;

    const entities: GameEntity[] = [];
    const particles: Particle[] = [];
    const floatingTexts: FloatingText[] = [];

    const spawnParticles = (x: number, y: number, color: string, count = 12) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 60 + Math.random() * 140;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color,
          size: 3 + Math.random() * 3.5,
        });
      }
    };

    const addFloatingText = (x: number, y: number, text: string, color: string) => {
      floatingTexts.push({ x, y, text, color, life: 0.85 });
    };

    const spawnEntity = () => {
      const speedMult = 1 + Math.min(elapsed / 42, 1.45);
      const roll = Math.random();

      let kind: EntityKind = 'furniture';
      let radius = 22;

      if (roll < 0.22) {
        kind = 'key';
        radius = 25;
      } else if (roll < 0.32) {
        kind = 'teacup';
        radius = 26;
      } else if (roll < 0.45) {
        kind = 'card';
        radius = 25;
      } else if (roll < 0.50) {
        kind = 'drink';
        radius = 26;
      } else if (roll < 0.54) {
        kind = 'eat';
        radius = 26;
      } else if (roll < 0.58) {
        kind = 'hatter_cup';
        radius = 26;
      } else if (roll < 0.79) {
        kind = 'furniture';
        radius = 33 + Math.random() * 4;
      } else {
        kind = 'soldier';
        radius = 32;
      }

      const margin = radius + 16;
      const x = margin + Math.random() * Math.max(40, width - margin * 2);

      entities.push({
        id: nextId++,
        kind,
        x,
        y: height + 50,
        radius,
        vx: (Math.random() - 0.5) * 32,
        vy: -(215 + Math.random() * 90) * speedMult,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 2.8,
      });
    };

    // Styrning: tryck vänster/höger eller svep
    const onPointerDown = (e: PointerEvent) => {
      if (!isRunning) return;
      pointerActive = true;
      lastPointerX = e.clientX;
      const rect = canvas.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      targetDir = relX < rect.width / 2 ? -1 : 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerActive || !isRunning) return;
      if (lastPointerX !== null) {
        const dx = e.clientX - lastPointerX;
        if (Math.abs(dx) > 3) {
          const dir = dx > 0 ? 1 : -1;
          const appliedDir = reverseTimer > 0 ? -dir : dir;
          playerX += dx * (reverseTimer > 0 ? -1.1 : 1.1);
          targetDir = appliedDir * 0.2;
        }
      }
      lastPointerX = e.clientX;
    };

    const onPointerUp = () => {
      pointerActive = false;
      lastPointerX = null;
      targetDir = 0;
    };

    const keysDown = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      keysDown.add(e.key);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.key);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const drawEntity = (ent: GameEntity) => {
      ctx.save();
      ctx.translate(ent.x, ent.y);

      const sprite = itemImages[ent.kind];
      const glow = itemGlowColor[ent.kind];

      if (sprite && sprite.complete && sprite.naturalWidth > 0) {
        const isDanger = ent.kind === 'furniture' || ent.kind === 'soldier';
        const ringColor = isDanger ? '#ef4444' : glow;

        ctx.shadowColor = ringColor;
        ctx.shadowBlur = isDanger ? 22 : 16;
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, ent.radius, 0, Math.PI * 2);
        ctx.clip();
        ctx.rotate(ent.rot * 0.2);
        ctx.drawImage(sprite, -ent.radius, -ent.radius, ent.radius * 2, ent.radius * 2);
        ctx.restore();

        // Tydlig färgkodad ring (röd för hinder, guld/grön/blå/rosa/lila för bra)
        ctx.beginPath();
        ctx.arc(0, 0, ent.radius, 0, Math.PI * 2);
        ctx.lineWidth = isDanger ? 4.5 : 3.2;
        ctx.strokeStyle = ringColor;
        ctx.stroke();

        // Tydlig mikro-etikett så man direkt ser vad det är
        ctx.shadowBlur = 0;
        const badgeText =
          ent.kind === 'key'
            ? '+10'
            : ent.kind === 'teacup'
              ? '+25'
              : ent.kind === 'card'
                ? '+5'
                : ent.kind === 'drink'
                  ? t.tinyTag
                  : ent.kind === 'eat'
                    ? t.giantTag
                    : ent.kind === 'hatter_cup'
                      ? '?'
                      : '✕';

        ctx.font = '900 10px Outfit, sans-serif';
        const pillW = Math.max(22, ctx.measureText(badgeText).width + 10);
        const pillY = ent.radius - 5;
        ctx.fillStyle = isDanger ? '#dc2626' : '#0f172a';
        drawRoundedRect(ctx, -pillW / 2, pillY - 7, pillW, 14, 7);
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = ringColor;
        ctx.stroke();

        ctx.fillStyle = isDanger ? '#ffffff' : ringColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText, 0, pillY + 0.5);

        ctx.restore();
        return;
      }

      ctx.rotate(ent.rot);

      if (ent.kind === 'key') {
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 14;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(-6, 0, 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(14, 0);
        ctx.moveTo(9, 0);
        ctx.lineTo(9, 6);
        ctx.moveTo(13, 0);
        ctx.lineTo(13, 5);
        ctx.stroke();
      } else if (ent.kind === 'teacup') {
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#10b981';
        drawRoundedRect(ctx, -12, -8, 22, 16, 6);
        ctx.fill();
        ctx.strokeStyle = '#a7f3d0';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(11, -1, 5, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
        ctx.fillStyle = '#ecfdf5';
        ctx.beginPath();
        ctx.ellipse(-1, -8, 11, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'card') {
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#ffffff';
        drawRoundedRect(ctx, -10, -14, 20, 28, 4);
        ctx.fill();
        ctx.fillStyle = '#e11d48';
        ctx.font = 'bold 14px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♥', 0, 1);
      } else if (ent.kind === 'drink') {
        // Blå "Drick mig"-flaska
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#0ea5e9';
        drawRoundedRect(ctx, -10, -6, 20, 20, 6);
        ctx.fill();
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(-4, -14, 8, 9);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t.drinkLabel, 0, 6);
      } else if (ent.kind === 'eat') {
        // Rosa "Ät mig"-kaka
        ctx.shadowColor = '#ec4899';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#f472b6';
        drawRoundedRect(ctx, -13, -10, 26, 20, 6);
        ctx.fill();
        ctx.strokeStyle = '#fbcfe8';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t.eatLabel, 0, 3);
      } else if (ent.kind === 'hatter_cup') {
        // Lila "Hattmakarens kopp"
        ctx.shadowColor = '#c084fc';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#9333ea';
        drawRoundedRect(ctx, -12, -8, 22, 16, 6);
        ctx.fill();
        ctx.strokeStyle = '#f3e8ff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('?', -1, 4);
      } else if (ent.kind === 'furniture') {
        // Möbler (svävande fåtölj/bord-hinder)
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#7c2d12';
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, -20, -14, 40, 24, 6);
        ctx.fill();
        ctx.stroke();
        // Bordsben / armstöd
        ctx.fillStyle = '#9a3412';
        ctx.fillRect(-17, 10, 6, 10);
        ctx.fillRect(11, 10, 6, 10);
      } else if (ent.kind === 'soldier') {
        // Kortspelssoldat
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3;
        drawRoundedRect(ctx, -16, -22, 32, 44, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.font = 'bold 20px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♠', 0, 0);
      }

      ctx.restore();
    };

    const drawPlayer = (radius: number) => {
      ctx.save();
      ctx.translate(playerX, playerY);

      // Glödande aura
      const auraColor =
        giantTimer > 0
          ? '#f472b6'
          : shrinkTimer > 0
            ? '#38bdf8'
            : reverseTimer > 0
              ? '#c084fc'
              : charMeta.primaryColor;

      ctx.shadowColor = auraColor;
      ctx.shadowBlur = giantTimer > 0 ? 28 : 18;

      // 3D-sfär med spelarens porträtt
      if (avatarImg.complete && avatarImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(avatarImg, -radius, -radius, radius * 2, radius * 2);
        ctx.restore();
      } else {
        const grad = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, radius * 0.15, 0, 0, radius);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.35, charMeta.primaryColor);
        grad.addColorStop(1, charMeta.secondaryColor === '#ffffff' ? '#dc2626' : charMeta.secondaryColor);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = auraColor;
      ctx.stroke();

      ctx.restore();
    };

    let lastTime = performance.now();
    let prevShrinkSec = 0;
    let prevGiantSec = 0;
    let prevReverseSec = 0;

    const loop = (now: number) => {
      if (!isRunning) return;
      if (width === 0 || height === 0) {
        resize();
        playerX = width / 2;
        playerY = Math.max(135, height * 0.22);
      }
      const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
      lastTime = now;
      elapsed += dt;

      // Timers
      if (shrinkTimer > 0) shrinkTimer = Math.max(0, shrinkTimer - dt);
      if (giantTimer > 0) giantTimer = Math.max(0, giantTimer - dt);
      if (reverseTimer > 0) reverseTimer = Math.max(0, reverseTimer - dt);
      if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

      const shrinkSec = Math.ceil(shrinkTimer);
      const giantSec = Math.ceil(giantTimer);
      const reverseSec = Math.ceil(reverseTimer);
      if (
        shrinkSec !== prevShrinkSec ||
        giantSec !== prevGiantSec ||
        reverseSec !== prevReverseSec
      ) {
        prevShrinkSec = shrinkSec;
        prevGiantSec = giantSec;
        prevReverseSec = reverseSec;
        setActiveEffects({
          shrink: shrinkSec,
          giant: giantSec,
          reverse: reverseSec,
        });
      }

      // Tangentbord
      let kbDir = 0;
      if (keysDown.has('ArrowLeft') || keysDown.has('a') || keysDown.has('A')) kbDir -= 1;
      if (keysDown.has('ArrowRight') || keysDown.has('d') || keysDown.has('D')) kbDir += 1;

      const moveDir = kbDir !== 0 ? kbDir : targetDir;
      const effectiveDir = reverseTimer > 0 ? -moveDir : moveDir;
      const moveSpeed = shrinkTimer > 0 ? 370 : 300;
      playerX += effectiveDir * moveSpeed * dt;

      const playerRadius = giantTimer > 0 ? 35 : shrinkTimer > 0 ? 13 : 22;
      playerX = Math.max(playerRadius + 10, Math.min(width - playerRadius - 10, playerX));

      // Passiva poäng för att falla djupare
      distanceAcc += dt * (shrinkTimer > 0 ? 6 : 3);
      if (distanceAcc >= 1) {
        const pts = Math.floor(distanceAcc);
        distanceAcc -= pts;
        currentScore += pts;
        setScore(currentScore);
      }

      // Spawna objekt
      const spawnInterval = Math.max(0.32, 0.78 - elapsed * 0.01);
      spawnTimer += dt;
      if (spawnTimer >= spawnInterval) {
        spawnTimer = 0;
        spawnEntity();
      }

      // Rita bakgrund (snurrande 3D-kaninhål)
      ctx.save();
      if (shakeTime > 0) {
        ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
      }

      ctx.fillStyle = '#070a14';
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height * 0.45;
      const ringCount = 9;
      for (let i = 0; i < ringCount; i++) {
        const rawPhase = (elapsed * 1.4 + i / ringCount) % 1;
        const phase = rawPhase < 0 ? rawPhase + 1 : rawPhase;
        const r = Math.max(1, phase * Math.max(width, height) * 0.85);
        ctx.beginPath();
        ctx.ellipse(
          cx + Math.sin(elapsed * 2 + i) * 10,
          cy + Math.cos(elapsed * 1.6 + i) * 10,
          r,
          r * 1.25,
          elapsed * 0.5 + i * 0.4,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(16, 185, 129, ${0.28 * (1 - phase)})`
            : `rgba(168, 85, 247, ${0.28 * (1 - phase)})`;
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Uppdatera & rita objekt
      for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities[i];
        ent.x += ent.vx * dt;
        ent.y += ent.vy * dt;
        ent.rot += ent.vRot * dt;

        if (ent.x < ent.radius + 8 || ent.x > width - ent.radius - 8) {
          ent.vx *= -1;
        }

        drawEntity(ent);

        // Kollision med spelare
        const dx = ent.x - playerX;
        const dy = ent.y - playerY;
        const dist = Math.hypot(dx, dy);

        if (dist < playerRadius + ent.radius * 0.85) {
          if (ent.kind === 'key') {
            currentScore += 10;
            setScore(currentScore);
            sound.collect(10);
            spawnParticles(ent.x, ent.y, '#fbbf24', 10);
            addFloatingText(ent.x, ent.y, '+10', '#fde047');
            entities.splice(i, 1);
            continue;
          }
          if (ent.kind === 'teacup') {
            currentScore += 25;
            setScore(currentScore);
            sound.collect(25);
            spawnParticles(ent.x, ent.y, '#34d399', 14);
            addFloatingText(ent.x, ent.y, '+25', '#6ee7b7');
            entities.splice(i, 1);
            continue;
          }
          if (ent.kind === 'card') {
            currentScore += 5;
            setScore(currentScore);
            sound.collect(5);
            spawnParticles(ent.x, ent.y, '#fb7185', 8);
            addFloatingText(ent.x, ent.y, '+5', '#fda4af');
            entities.splice(i, 1);
            continue;
          }
          if (ent.kind === 'drink') {
            shrinkTimer = 5;
            giantTimer = 0;
            sound.powerUp('shrink');
            spawnParticles(ent.x, ent.y, '#38bdf8', 14);
            addFloatingText(ent.x, ent.y, t.shrunk, '#7dd3fc');
            entities.splice(i, 1);
            continue;
          }
          if (ent.kind === 'eat') {
            giantTimer = 4;
            shrinkTimer = 0;
            sound.powerUp('giant');
            spawnParticles(ent.x, ent.y, '#f472b6', 16);
            addFloatingText(ent.x, ent.y, t.giant, '#f9a8d4');
            entities.splice(i, 1);
            continue;
          }
          if (ent.kind === 'hatter_cup') {
            reverseTimer = 4;
            sound.powerUp('reverse');
            spawnParticles(ent.x, ent.y, '#c084fc', 14);
            addFloatingText(ent.x, ent.y, t.reversed, '#d8b4fe');
            entities.splice(i, 1);
            continue;
          }

          // Hinder: möbler eller kortspelssoldat
          if (giantTimer > 0) {
            currentScore += 20;
            setScore(currentScore);
            shakeTime = 0.16;
            sound.smash();
            spawnParticles(ent.x, ent.y, '#fb923c', 18);
            addFloatingText(ent.x, ent.y, t.smashed, '#fdba74');
            entities.splice(i, 1);
            continue;
          } else {
            // Game Over!
            isRunning = false;
            sound.gameOver();
            spawnParticles(playerX, playerY, '#ef4444', 24);
            setFinalScore(currentScore);
            setGameOver(true);
            updatePlayerScore(player, 'hole', currentScore).then(({ player: updated, isNewRecord: rec }) => {
              onPlayerUpdated(updated);
              setIsNewRecord(rec);
            });
            break;
          }
        }

        if (ent.y < -60) {
          entities.splice(i, 1);
        }
      }

      // Rita spelaren
      drawPlayer(playerRadius);

      // Partiklar
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Flytande poängtexter
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y -= 45 * dt;
        ft.life -= dt;
        if (ft.life <= 0) {
          floatingTexts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.min(1, ft.life * 1.4);
        ctx.font = '800 15px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.globalAlpha = 1;
      }

      ctx.restore();

      if (isRunning) {
        animId = requestAnimationFrame(loop);
      }
    };

    animId = requestAnimationFrame(loop);

    return () => {
      isRunning = false;
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [runId, player.character]);

  const handleReplay = () => {
    sound.tap();
    setScore(0);
    setFinalScore(0);
    setIsNewRecord(false);
    setGameOver(false);
    setRunId((r) => r + 1);
  };

  return (
    <div className="relative z-10 mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-[#070a14]">
      {/* HUD */}
      <div className="pointer-events-none absolute top-0 right-0 left-0 z-20 flex items-center justify-between px-4 pt-4">
        <button
          type="button"
          onClick={() => {
            sound.tap();
            onExit();
          }}
          className="glass-button pointer-events-auto flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.menu}
        </button>

        <div className="glass-panel rounded-2xl px-4 py-1.5 text-center">
          <p className="text-[10px] font-bold tracking-wider text-slate-300 uppercase">{t.scoreLabel}</p>
          <p className="font-display text-xl font-black text-emerald-300">{score}</p>
        </div>
      </div>

      {/* Aktiva power-ups */}
      <div className="pointer-events-none absolute top-18 right-0 left-0 z-20 flex flex-wrap justify-center gap-2 px-4">
        {activeEffects.shrink > 0 && (
          <span className="rounded-full border border-sky-400/50 bg-sky-500/30 px-3 py-1 text-xs font-extrabold text-sky-100 backdrop-blur">
            {t.smallEffect} ({activeEffects.shrink}s)
          </span>
        )}
        {activeEffects.giant > 0 && (
          <span className="rounded-full border border-pink-400/50 bg-pink-500/30 px-3 py-1 text-xs font-extrabold text-pink-100 backdrop-blur">
            {t.giantEffect} ({activeEffects.giant}s)
          </span>
        )}
        {activeEffects.reverse > 0 && (
          <span className="animate-pulse rounded-full border border-purple-400/60 bg-purple-600/40 px-3 py-1 text-xs font-extrabold text-purple-100 backdrop-blur">
            {t.reverseEffect} ({activeEffects.reverse}s)
          </span>
        )}
      </div>

      {/* Spelcanvas */}
      <div className="relative min-h-0 flex-1 w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          className="block h-full w-full touch-none select-none"
        />
      </div>

      {/* Liten styrningshint + CellMark footer i botten */}
      {!gameOver && (
        <div className="shrink-0 bg-[#070a14] px-3 pt-1.5 pb-2.5 text-center">
          <p className="text-[11px] font-semibold text-slate-400/90">{t.holeHint}</p>
          <CellMarkFooter lang={lang} className="pt-1" />
        </div>
      )}

      {/* Game Over Modal */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-5 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-panel w-full max-w-sm rounded-3xl border border-emerald-400/40 p-6 text-center"
            >
              {isNewRecord && (
                <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.newRecord}
                </div>
              )}

              <h2 className="font-display text-2xl font-black text-white">{t.holeCrashTitle}</h2>
              <p className="mt-1 text-xs text-slate-300">{t.holeCrashSub} {player.name}!</p>

              <div className="my-5 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">{t.yourScore}</p>
                <p className="font-display mt-1 text-4xl font-black text-emerald-300">
                  {finalScore}
                </p>
                <div className="mt-2 flex items-center justify-center gap-1.5 text-xs text-amber-300">
                  <Trophy className="h-3.5 w-3.5" />
                  <span>{t.best}: {Math.max(player.high_score_hole, finalScore)} p</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="font-display flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 py-3.5 text-base font-extrabold text-slate-950 shadow-lg active:scale-97"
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
    </div>
  );
};
