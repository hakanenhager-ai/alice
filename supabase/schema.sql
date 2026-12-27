-- Kör denna SQL i Supabase SQL Editor för projektet "Alice"
-- Skapar/uppdaterar tabellen players för alla 8 karaktärer samt aktiverar Realtime, GRANT & RLS-policys.

CREATE TABLE IF NOT EXISTS public.players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  character TEXT NOT NULL,
  high_score_hole INTEGER NOT NULL DEFAULT 0,
  high_score_roses INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Uppdatera CHECK-villkor för alla 8 karaktärer
ALTER TABLE public.players DROP CONSTRAINT IF EXISTS players_character_check;
ALTER TABLE public.players
  ADD CONSTRAINT players_character_check
  CHECK (character IN ('alice', 'hatter', 'rabbit', 'cheshire', 'queen', 'caterpillar', 'hare', 'dormouse'));

-- Index för snabba topplistor
CREATE INDEX IF NOT EXISTS idx_players_hole ON public.players (high_score_hole DESC);
CREATE INDEX IF NOT EXISTS idx_players_roses ON public.players (high_score_roses DESC);

-- Tabellrättigheter för anon & authenticated
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.players TO anon, authenticated;

-- Aktivera Row Level Security (RLS)
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

-- Tillåt alla konferensdeltagare att läsa topplistan, registrera sig och uppdatera sina poäng
DROP POLICY IF EXISTS "Allow public read players" ON public.players;
CREATE POLICY "Allow public read players"
  ON public.players FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow public insert players" ON public.players;
CREATE POLICY "Allow public insert players"
  ON public.players FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update players" ON public.players;
CREATE POLICY "Allow public update players"
  ON public.players FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Aktivera Supabase Realtime för tabellen players (ignorera om den redan är tillagd)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'players'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.players;
  END IF;
END $$;
