-- Migration script to add location fields to listings table
-- This adds address, city, and country fields to the listings table

-- Add address column to listings table
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS address TEXT;

-- Add city column to listings table
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS city TEXT;

-- Add country column to listings table
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS country TEXT;

-- Update the complete schema file to reflect these changes
-- The updated schema should look like this:

/*
-- Updated Listings table structure
CREATE TABLE IF NOT EXISTS public.listings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  price_per_day NUMERIC(10,2) NOT NULL,
  deposit_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  address TEXT,
  city TEXT,
  country TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
*/