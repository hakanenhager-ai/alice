import { supabase, isSupabaseConfigured } from './supabase';
import type { CharacterId, Player } from '../types/game';

const PLAYER_ID_KEY = 'alice_conference_player_id';
const PLAYER_CACHE_KEY = 'alice_conference_player_cache';
const DEMO_PLAYERS_KEY = 'alice_conference_demo_players';

const SEED_DEMO_PLAYERS: Player[] = [
  {
    id: 'demo-1',
    name: 'Astrid',
    character: 'alice',
    high_score_hole: 340,
    high_score_roses: 290,
    created_at: new Date(Date.now() - 3600_000).toISOString(),
  },
  {
    id: 'demo-2',
    name: 'Oskar',
    character: 'hatter',
    high_score_hole: 410,
    high_score_roses: 240,
    created_at: new Date(Date.now() - 3000_000).toISOString(),
  },
  {
    id: 'demo-3',
    name: 'Maja',
    character: 'cheshire',
    high_score_hole: 275,
    high_score_roses: 360,
    created_at: new Date(Date.now() - 2400_000).toISOString(),
  },
  {
    id: 'demo-4',
    name: 'Viktor',
    character: 'rabbit',
    high_score_hole: 195,
    high_score_roses: 210,
    created_at: new Date(Date.now() - 1800_000).toISOString(),
  },
  {
    id: 'demo-5',
    name: 'Elsa',
    character: 'queen',
    high_score_hole: 310,
    high_score_roses: 330,
    created_at: new Date(Date.now() - 1200_000).toISOString(),
  },
];

function getDemoPlayers(): Player[] {
  try {
    const raw = localStorage.getItem(DEMO_PLAYERS_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_PLAYERS_KEY, JSON.stringify(SEED_DEMO_PLAYERS));
      return SEED_DEMO_PLAYERS;
    }
    return JSON.parse(raw) as Player[];
  } catch {
    return SEED_DEMO_PLAYERS;
  }
}

function saveDemoPlayers(players: Player[]) {
  try {
    localStorage.setItem(DEMO_PLAYERS_KEY, JSON.stringify(players));
  } catch {
    // Ignorera lagringsfel
  }
}

export function getCachedPlayer(): Player | null {
  try {
    const raw = localStorage.getItem(PLAYER_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Player) : null;
  } catch {
    return null;
  }
}

export function cachePlayer(player: Player | null) {
  try {
    if (!player) {
      localStorage.removeItem(PLAYER_ID_KEY);
      localStorage.removeItem(PLAYER_CACHE_KEY);
      return;
    }
    localStorage.setItem(PLAYER_ID_KEY, player.id);
    localStorage.setItem(PLAYER_CACHE_KEY, JSON.stringify(player));
  } catch {
    // Ignorera lagringsfel
  }
}

export async function restoreCurrentPlayer(): Promise<Player | null> {
  const cached = getCachedPlayer();
  const savedId = localStorage.getItem(PLAYER_ID_KEY);
  if (!savedId) return null;

  if (!isSupabaseConfigured || !supabase) {
    const demo = getDemoPlayers().find((p) => p.id === savedId);
    return demo ?? cached;
  }

  const { data, error } = await supabase
    .from('players')
    .select('*')
    .eq('id', savedId)
    .maybeSingle();

  if (error || !data) {
    return cached;
  }

  const player = data as Player;
  cachePlayer(player);
  return player;
}

export async function registerPlayer(name: string, character: CharacterId): Promise<Player> {
  const trimmedName = name.trim();

  if (!isSupabaseConfigured || !supabase) {
    const existingList = getDemoPlayers();
    const existing = existingList.find(
      (p) => p.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (existing) {
      const updated: Player = { ...existing, name: trimmedName, character };
      saveDemoPlayers(existingList.map((p) => (p.id === existing.id ? updated : p)));
      cachePlayer(updated);
      return updated;
    }

    const newPlayer: Player = {
      id: `local-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`,
      name: trimmedName,
      character,
      high_score_hole: 0,
      high_score_roses: 0,
      created_at: new Date().toISOString(),
    };
    const list = [newPlayer, ...existingList];
    saveDemoPlayers(list);
    cachePlayer(newPlayer);
    return newPlayer;
  }

  // Leta efter befintlig spelare med samma namn (skiftlägesokänsligt) för att undvika dubbletter
  const { data: existingData } = await supabase
    .from('players')
    .select('*')
    .ilike('name', trimmedName)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existingData) {
    const existing = existingData as Player;
    if (existing.character !== character || existing.name !== trimmedName) {
      const { data: updatedData } = await supabase
        .from('players')
        .update({ name: trimmedName, character })
        .eq('id', existing.id)
        .select()
        .single();

      const saved = (updatedData as Player) || { ...existing, name: trimmedName, character };
      cachePlayer(saved);
      return saved;
    }
    cachePlayer(existing);
    return existing;
  }

  const { data, error } = await supabase
    .from('players')
    .insert({
      name: trimmedName,
      character,
      high_score_hole: 0,
      high_score_roses: 0,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Kunde inte spara spelare: ${error.message}`);
  }

  const player = data as Player;
  cachePlayer(player);
  return player;
}

export async function updatePlayerScore(
  player: Player,
  game: 'hole' | 'roses',
  score: number
): Promise<{ player: Player; isNewRecord: boolean }> {
  const field = game === 'hole' ? 'high_score_hole' : 'high_score_roses';
  const currentBest = player[field] ?? 0;

  if (score <= currentBest) {
    return { player, isNewRecord: false };
  }

  const updatedLocal: Player = {
    ...player,
    [field]: score,
  };

  if (!isSupabaseConfigured || !supabase) {
    const list = getDemoPlayers().map((p) => (p.id === player.id ? updatedLocal : p));
    saveDemoPlayers(list);
    cachePlayer(updatedLocal);
    return { player: updatedLocal, isNewRecord: true };
  }

  const { data, error } = await supabase
    .from('players')
    .update({ [field]: score })
    .eq('id', player.id)
    .select()
    .single();

  if (error || !data) {
    // Behåll lokalt cache även om nätverket på bussen tappar täckning tillfälligt
    cachePlayer(updatedLocal);
    return { player: updatedLocal, isNewRecord: true };
  }

  const saved = data as Player;
  cachePlayer(saved);
  return { player: saved, isNewRecord: true };
}

export async function fetchAllPlayers(): Promise<Player[]> {
  if (!isSupabaseConfigured || !supabase) {
    return getDemoPlayers();
  }

  const { data, error } = await supabase
    .from('players')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) {
    return getDemoPlayers();
  }

  return data as Player[];
}

export function subscribeToPlayers(onChange: () => void): () => void {
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }

  const client = supabase;
  const channel = client
    .channel('players-realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'players' },
      () => {
        onChange();
      }
    )
    .subscribe();

  return () => {
    client.removeChannel(channel);
  };
}
