import React from 'react';

export const WonderlandBackground: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[#060913]">
      {/* Djup surrealistisk gradient inspirerad av Midjourney-paletten */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 12%, rgba(34, 211, 238, 0.22), transparent 44%), radial-gradient(circle at 86% 18%, rgba(236, 72, 153, 0.24), transparent 44%), radial-gradient(circle at 75% 78%, rgba(251, 191, 36, 0.16), transparent 46%), radial-gradient(circle at 22% 85%, rgba(16, 185, 129, 0.2), transparent 50%)',
        }}
      />

      {/* Svävande 3D-bokeh-ljusklot (cyan, magenta, guld, smaragd) */}
      <div className="animate-pulse-glow absolute -top-24 -left-20 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
      <div
        className="animate-pulse-glow absolute top-1/4 -right-24 h-80 w-80 rounded-full bg-fuchsia-500/22 blur-3xl"
        style={{ animationDelay: '1.1s' }}
      />
      <div
        className="animate-pulse-glow absolute bottom-12 -left-16 h-64 w-64 rounded-full bg-emerald-500/18 blur-3xl"
        style={{ animationDelay: '1.9s' }}
      />
      <div
        className="animate-pulse-glow absolute -bottom-20 right-1/4 h-72 w-72 rounded-full bg-amber-400/16 blur-3xl"
        style={{ animationDelay: '2.6s' }}
      />

      {/* Subtilt holografiskt rutnät för djupkänsla */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(103, 232, 249, 0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(103, 232, 249, 0.45) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
          maskImage: 'radial-gradient(ellipse at center, black 35%, transparent 80%)',
        }}
      />
    </div>
  );
};
