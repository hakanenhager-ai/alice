import React from 'react';
import { CHARACTERS } from '../data/characters';
import type { CharacterId } from '../types/game';

interface CharacterAvatarProps {
  character: CharacterId;
  size?: number;
  className?: string;
  animated?: boolean;
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  character,
  size = 96,
  className = '',
  animated = true,
}) => {
  const meta = CHARACTERS[character] ?? CHARACTERS.alice;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${
        animated ? 'animate-float-slow' : ''
      } ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Yttre 3D-glöd */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full blur-md"
        style={{
          background: `radial-gradient(circle, ${meta.glowColor} 0%, transparent 72%)`,
        }}
      />

      {/* Glossy 3D-ram med Midjourney-porträtt */}
      <div
        className="relative h-full w-full overflow-hidden rounded-full border-2 shadow-[0_12px_24px_-6px_rgba(0,0,0,0.75)]"
        style={{
          borderColor: meta.accentColor,
          boxShadow: `0 10px 22px -6px rgba(0,0,0,0.75), 0 0 18px -4px ${meta.glowColor}`,
        }}
      >
        <img
          src={`/avatars/${character}.jpg`}
          alt={meta.name.sv}
          loading="eager"
          className="h-full w-full object-cover object-top"
        />
        {/* Subtil 3D-glasreflektion */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              'linear-gradient(155deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 42%, rgba(0,0,0,0.18) 100%)',
          }}
        />
      </div>
    </div>
  );
};
