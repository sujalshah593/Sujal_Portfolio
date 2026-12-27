-- Portfolio contact messages table
-- Run this in your Supabase SQL Editor to persist "Say hi" messages

CREATE TABLE IF NOT EXISTS public.portfolio_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.portfolio_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.portfolio_messages FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "Deny public access to portfolio_messages" ON public.portfolio_messages;
CREATE POLICY "Deny public access to portfolio_messages"
  ON public.portfolio_messages
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);
