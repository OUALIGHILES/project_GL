-- SQL Script to fix the users table structure in Supabase
-- This ensures the table has the correct columns as per the application requirements

-- Add missing columns if they don't exist
DO $$
BEGIN
  -- Check if phone column exists, if not add it
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='phone') THEN
    ALTER TABLE public.users ADD COLUMN phone TEXT;
  END IF;

  -- Check if address column exists, if not add it
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='address') THEN
    ALTER TABLE public.users ADD COLUMN address TEXT;
  END IF;

  -- Check if bio column exists, if not add it
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='bio') THEN
    ALTER TABLE public.users ADD COLUMN bio TEXT;
  END IF;
END $$;

-- If the users table was originally created with a different structure,
-- you might need to recreate it properly. Here's the complete table structure:
/*
-- Drop the table if it exists (be careful with this in production!)
-- Only run this if you want to recreate the table from scratch
-- DROP TABLE IF EXISTS public.users CASCADE;

-- Recreate with the correct structure (only if needed)
-- CREATE TABLE public.users (
--   id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
--   email TEXT NOT NULL UNIQUE,
--   password_hash TEXT NOT NULL,
--   full_name TEXT NOT NULL,
--   user_type TEXT NOT NULL CHECK (user_type IN ('renter', 'owner')),
--   avatar_url TEXT,
--   phone TEXT,
--   address TEXT,
--   bio TEXT,
--   created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
-- );
*/

-- Make sure RLS is enabled
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Add RLS policies
CREATE POLICY "Users can view their own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Anyone can view public user info" ON public.users
  FOR SELECT USING (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_user_type ON public.users(user_type);