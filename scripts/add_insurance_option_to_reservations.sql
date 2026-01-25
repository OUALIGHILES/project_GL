-- Add insurance_option column to reservations table
ALTER TABLE public.reservations 
ADD COLUMN IF NOT EXISTS insurance_option BOOLEAN DEFAULT FALSE;