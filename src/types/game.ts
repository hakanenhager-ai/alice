export type CharacterId = 'alice' | 'hatter' | 'rabbit' | 'cheshire' | 'queen';

export interface Player {
  id: string;
  name: string;
  character: CharacterId;
  high_score_hole: number;
  high_score_roses: number;
  created_at: string;
}

export type AppScreen =
  | 'onboarding'
  | 'menu'
  | 'leaderboard'
  | 'game-hole'
  | 'game-roses'
  | 'admin';

export type LeaderboardFilter = 'total' | 'hole' | 'roses';

export interface CharacterMeta {
  id: CharacterId;
  name: string;
  pluralName: string;
  trait: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glowColor: string;
  gradientClass: string;
  borderClass: string;
  badgeClass: string;
  particleLabel: string;
  particleColors: string[];
}
