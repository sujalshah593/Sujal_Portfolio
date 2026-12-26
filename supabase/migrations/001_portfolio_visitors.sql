-- Portfolio unique visitors table & atomic registration RPC
-- Run this in your Supabase SQL Editor

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.portfolio_visitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id uuid NOT NULL UNIQUE,
  first_visit timestamptz NOT NULL DEFAULT now(),
  last_visit timestamptz NOT NULL DEFAULT now(),
  visit_count integer NOT NULL DEFAULT 1 CHECK (visit_count >= 1)
);

CREATE INDEX IF NOT EXISTS idx_portfolio_visitors_visitor_id
  ON public.portfolio_visitors (visitor_id);

-- Enable Row Level Security and block all public (anon / authenticated) access
ALTER TABLE public.portfolio_visitors ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.portfolio_visitors FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "Deny public access to portfolio_visitors" ON public.portfolio_visitors;
CREATE POLICY "Deny public access to portfolio_visitors"
  ON public.portfolio_visitors
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- Atomic upsert + count function to prevent duplicate records under concurrent requests
CREATE OR REPLACE FUNCTION public.register_portfolio_visitor(p_visitor_id uuid)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total_count bigint;
BEGIN
  INSERT INTO public.portfolio_visitors (visitor_id, first_visit, last_visit, visit_count)
  VALUES (p_visitor_id, now(), now(), 1)
  ON CONFLICT (visitor_id)
  DO UPDATE SET
    last_visit = now(),
    visit_count = public.portfolio_visitors.visit_count + 1;

  SELECT COUNT(*)::bigint INTO total_count FROM public.portfolio_visitors;
  RETURN total_count;
END;
$$;

REVOKE ALL ON FUNCTION public.register_portfolio_visitor(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.register_portfolio_visitor(uuid) TO service_role;
