-- Supabase Database Migration Script

-- Add location columns to listings table
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS country TEXT;

-- Add missing columns to users table
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS bio TEXT;

-- Add indexes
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

-- Create storage bucket if it doesn't exist
-- Note: This requires using the Storage API or Admin API, not direct SQL
-- The bucket creation will be handled separately