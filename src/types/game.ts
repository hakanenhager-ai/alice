export type Language = 'sv' | 'en';

export type CharacterId =
  | 'alice'
  | 'rabbit'
  | 'hatter'
  | 'cheshire'
  | 'caterpillar'
  | 'queen'
  | 'hare'
  | 'dormouse';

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
  name: Record<Language, string>;
  pluralName: Record<Language, string>;
  role: Record<Language, string>;
  promise: Record<Language, string>;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glowColor: string;
  gradientClass: string;
  borderClass: string;
  badgeClass: string;
  particleColors: string[];
}
