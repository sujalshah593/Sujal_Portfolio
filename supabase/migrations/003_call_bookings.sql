-- Call bookings table for Portfolio "Book a call" modal
-- Run this in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS public.call_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  discussion text,
  booking_date date NOT NULL,
  booking_time text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Prevent duplicate active bookings for the same date and time
CREATE UNIQUE INDEX IF NOT EXISTS call_bookings_active_slot_idx
  ON public.call_bookings (booking_date, booking_time)
  WHERE status <> 'cancelled';

-- Fast lookup for upcoming active bookings
CREATE INDEX IF NOT EXISTS call_bookings_date_status_idx
  ON public.call_bookings (booking_date, status);

ALTER TABLE public.call_bookings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.call_bookings FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "Deny public access to call_bookings" ON public.call_bookings;
CREATE POLICY "Deny public access to call_bookings"
  ON public.call_bookings
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);
 +