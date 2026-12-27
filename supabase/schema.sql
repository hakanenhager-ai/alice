-- Kör denna SQL i Supabase SQL Editor för projektet "Alice"
-- Skapar tabellen players samt aktiverar Realtime & RLS-policys för konferensspelet.

CREATE TABLE IF NOT EXISTS public.players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  character TEXT NOT NULL CHECK (character IN ('alice', 'hatter', 'rabbit', 'cheshire', 'queen')),
  high_score_hole INTEGER NOT NULL DEFAULT 0,
  high_score_roses INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index för snabba topplistor
CREATE INDEX IF NOT EXISTS idx_players_hole ON public.players (high_score_hole DESC);
CREATE INDEX IF NOT EXISTS idx_players_roses ON public.players (high_score_roses DESC);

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
