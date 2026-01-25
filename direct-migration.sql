-- Direct migration script for DZ Rentit marketplace
-- Copy and paste this into your Supabase SQL Editor

-- Add missing columns to listings table
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS country TEXT;

-- Add missing columns to users table  
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS bio TEXT;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_listings_city ON public.listings(city);
CREATE INDEX IF NOT EXISTS idx_listings_country ON public.listings(country);

-- Ensure RLS policies exist
CREATE POLICY IF NOT EXISTS "Owners can insert their own listings" ON public.listings
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY IF NOT EXISTS "Owners can update their own listings" ON public.listings
  FOR UPDATE USING (auth.uid() = owner_id);

-- Insert default categories if they don't exist
INSERT INTO public.categories (name) VALUES
  ('Electronics'),
  ('Furniture'),
  ('Vehicles'),
  ('Clothing'),
  ('Sports Equipment'),
  ('Books'),
  ('Other')
ON CONFLICT (name) DO NOTHING;

-- Create storage bucket for listing images
INSERT INTO storage.buckets (id, name, public, avif_autodetection, file_size_limit, allowed_mime_types)
VALUES ('listing-images', 'listing-images', true, false, 5242880, '{image/png,image/jpeg,image/webp,image/gif}')
ON CONFLICT (id) DO NOTHING;