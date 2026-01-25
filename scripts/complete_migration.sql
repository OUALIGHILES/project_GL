-- Complete migration script for DZ Rentit marketplace
-- Run this in your Supabase SQL editor to ensure all tables and columns are properly set up

-- Add missing columns to listings table if they don't exist
DO $$
BEGIN
  -- Check if address column exists, if not add it
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='address') THEN
    ALTER TABLE public.listings ADD COLUMN address TEXT;
  END IF;

  -- Check if city column exists, if not add it
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='city') THEN
    ALTER TABLE public.listings ADD COLUMN city TEXT;
  END IF;

  -- Check if country column exists, if not add it
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='country') THEN
    ALTER TABLE public.listings ADD COLUMN country TEXT;
  END IF;
END $$;

-- Ensure the users table has the extended columns if needed
DO $$
BEGIN
  -- Check if phone column exists, if not add it
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='phone') THEN
    ALTER TABLE public.users ADD COLUMN phone TEXT;
  END IF;

  -- Check if bio column exists, if not add it
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='bio') THEN
    ALTER TABLE public.users ADD COLUMN bio TEXT;
  END IF;

  -- Check if address column exists in users table, if not add it
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='address') THEN
    ALTER TABLE public.users ADD COLUMN address TEXT;
  END IF;
END $$;

-- Add indexes for better performance if they don't exist
DO $$
BEGIN
  -- Index for listings by location
  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'listings' AND indexname = 'idx_listings_city') THEN
    CREATE INDEX idx_listings_city ON public.listings(city);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'listings' AND indexname = 'idx_listings_country') THEN
    CREATE INDEX idx_listings_country ON public.listings(country);
  END IF;

  -- Index for listings by owner_id and category_id (these might already exist but let's ensure)
  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'listings' AND indexname = 'idx_listings_owner_id') THEN
    CREATE INDEX idx_listings_owner_id ON public.listings(owner_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE tablename = 'listings' AND indexname = 'idx_listings_category_id') THEN
    CREATE INDEX idx_listings_category_id ON public.listings(category_id);
  END IF;
END $$;

-- Ensure RLS is enabled on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW_LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Ensure RLS policies exist (won't duplicate if they already exist)
-- Users policies
CREATE POLICY IF NOT EXISTS "Users can view their own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY IF NOT EXISTS "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY IF NOT EXISTS "Anyone can view public user info" ON public.users
  FOR SELECT USING (true);

-- Listings policies
CREATE POLICY IF NOT EXISTS "Anyone can view listings" ON public.listings
  FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS "Owners can insert their own listings" ON public.listings
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY IF NOT EXISTS "Owners can update their own listings" ON public.listings
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY IF NOT EXISTS "Owners can delete their own listings" ON public.listings
  FOR DELETE USING (auth.uid() = owner_id);

-- Listing images policies
CREATE POLICY IF NOT EXISTS "Anyone can view listing images" ON public.listing_images
  FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS "Owners can manage images on their listings" ON public.listing_images
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND owner_id = auth.uid())
  );

CREATE POLICY IF NOT EXISTS "Owners can delete images on their listings" ON public.listing_images
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND owner_id = auth.uid())
  );

-- Reservations policies
CREATE POLICY IF NOT EXISTS "Users can view their own reservations" ON public.reservations
  FOR SELECT USING (auth.uid() = renter_id OR auth.uid() IN (
    SELECT owner_id FROM public.listings WHERE id = listing_id
  ));

CREATE POLICY IF NOT EXISTS "Renters can insert reservations" ON public.reservations
  FOR INSERT WITH CHECK (auth.uid() = renter_id);

CREATE POLICY IF NOT EXISTS "Owners can update reservations on their listings" ON public.reservations
  FOR UPDATE USING (auth.uid() IN (
    SELECT owner_id FROM public.listings WHERE id = listing_id
  ));

-- Calendar entries policies
CREATE POLICY IF NOT EXISTS "Anyone can view calendar entries" ON public.calendar_entries
  FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS "Owners can manage calendar for their listings" ON public.calendar_entries
  FOR ALL USING (auth.uid() IN (
    SELECT owner_id FROM public.listings WHERE id = listing_id
  ));

-- Reviews policies
CREATE POLICY IF NOT EXISTS "Users can view reviews" ON public.reviews
  FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS "Users can insert reviews on reservations they're involved in" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = reviewer_id);

-- Payments policies
CREATE POLICY IF NOT EXISTS "Users can view payments for their reservations" ON public.payments
  FOR SELECT USING (auth.uid() IN (
    SELECT renter_id FROM public.reservations WHERE id = reservation_id
  ) OR auth.uid() IN (
    SELECT owner_id FROM public.listings WHERE id IN (
      SELECT listing_id FROM public.reservations WHERE id = reservation_id
    )
  ));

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

-- Ensure the storage bucket for listing images exists
INSERT INTO storage.buckets (id, name, public, avif_autodetection, file_size_limit, allowed_mime_types)
VALUES ('listing-images', 'listing-images', true, false, 5242880, '{image/png,image/jpeg,image/webp,image/gif}')
ON CONFLICT (id) DO NOTHING;