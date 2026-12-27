import React from 'react';

export const WonderlandBackground: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[#070a14]">
      {/* Djup surrealistisk gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 15%, rgba(16, 185, 129, 0.22), transparent 45%), radial-gradient(circle at 85% 22%, rgba(168, 85, 247, 0.24), transparent 45%), radial-gradient(circle at 50% 85%, rgba(220, 38, 38, 0.16), transparent 52%)',
        }}
      />

      {/* Svävande 3D-ljusklot */}
      <div className="animate-pulse-glow absolute -top-24 -left-20 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
      <div
        className="animate-pulse-glow absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-fuchsia-600/20 blur-3xl"
        style={{ animationDelay: '1.2s' }}
      />
      <div
        className="animate-pulse-glow absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl"
        style={{ animationDelay: '2.1s' }}
      />

      {/* Subtilt rutnät för djupkänsla */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
          maskImage: 'radial-gradient(ellipse at center, black 35%, transparent 80%)',
        }}
      />
    </div>
  );
};
