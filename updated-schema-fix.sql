-- Run this SQL in your Supabase SQL Editor to fix the database schema

-- First, make sure the user_type column allows the values we need and has a default
ALTER TABLE users ALTER COLUMN user_type DROP NOT NULL;
ALTER TABLE users ALTER COLUMN user_type SET DEFAULT 'renter';

-- If the user_type column doesn't have the proper check constraint, add it
DO $$
BEGIN
  -- Check if the constraint exists and add it if it doesn't
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_name = 'users' AND ccu.column_name = 'user_type'
  ) THEN
    ALTER TABLE users ADD CONSTRAINT user_type_check CHECK (user_type IN ('renter', 'owner'));
  END IF;
END $$;

-- Also make sure password_hash allows nulls or has a default
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
ALTER TABLE users ALTER COLUMN password_hash SET DEFAULT '';

-- Make sure all the required columns exist
DO $$
BEGIN
  -- Add name column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='name') THEN
    ALTER TABLE public.users ADD COLUMN name TEXT DEFAULT '';
  END IF;

  -- Add full_name column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='full_name') THEN
    ALTER TABLE public.users ADD COLUMN full_name TEXT DEFAULT '';
  END IF;

  -- Add user_type column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='user_type') THEN
    ALTER TABLE public.users ADD COLUMN user_type TEXT DEFAULT 'renter';
    ALTER TABLE users ADD CONSTRAINT user_type_check_new CHECK (user_type IN ('renter', 'owner'));
  END IF;

  -- Add avatar_url column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='avatar_url') THEN
    ALTER TABLE public.users ADD COLUMN avatar_url TEXT;
  END IF;

  -- Add bio column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='bio') THEN
    ALTER TABLE public.users ADD COLUMN bio TEXT;
  END IF;

  -- Add rating_avg column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='rating_avg') THEN
    ALTER TABLE public.users ADD COLUMN rating_avg NUMERIC(3,2) DEFAULT 0;
  END IF;

  -- Add total_ratings column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='total_ratings') THEN
    ALTER TABLE public.users ADD COLUMN total_ratings INTEGER DEFAULT 0;
  END IF;

  -- Add address column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='address') THEN
    ALTER TABLE public.users ADD COLUMN address TEXT;
  END IF;

  -- Add phone column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='phone') THEN
    ALTER TABLE public.users ADD COLUMN phone TEXT;
  END IF;
END $$;

-- Add missing columns to listings table if they don't exist
DO $$
BEGIN
  -- Add address column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='address') THEN
    ALTER TABLE public.listings ADD COLUMN address TEXT;
  END IF;

  -- Add city column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='city') THEN
    ALTER TABLE public.listings ADD COLUMN city TEXT;
  END IF;

  -- Add country column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='listings' AND column_name='country') THEN
    ALTER TABLE public.listings ADD COLUMN country TEXT;
  END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_listings_city ON public.listings(city);
CREATE INDEX IF NOT EXISTS idx_listings_country ON public.listings(country);

-- Drop existing policies if they exist and recreate them (without IF NOT EXISTS)
DO $$
BEGIN
  -- Drop existing policies if they exist
  BEGIN
    DROP POLICY IF EXISTS "Owners can insert their own listings" ON public.listings;
  EXCEPTION
    WHEN undefined_object THEN
      -- Policy doesn't exist, continue
      NULL;
  END;

  BEGIN
    DROP POLICY IF EXISTS "Owners can update their own listings" ON public.listings;
  EXCEPTION
    WHEN undefined_object THEN
      -- Policy doesn't exist, continue
      NULL;
  END;

  BEGIN
    DROP POLICY IF EXISTS "Owners can delete their own listings" ON public.listings;
  EXCEPTION
    WHEN undefined_object THEN
      -- Policy doesn't exist, continue
      NULL;
  END;

  BEGIN
    DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
  EXCEPTION
    WHEN undefined_object THEN
      -- Policy doesn't exist, continue
      NULL;
  END;

  BEGIN
    DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
  EXCEPTION
    WHEN undefined_object THEN
      -- Policy doesn't exist, continue
      NULL;
  END;

  BEGIN
    DROP POLICY IF EXISTS "Anyone can view public user info" ON public.users;
  EXCEPTION
    WHEN undefined_object THEN
      -- Policy doesn't exist, continue
      NULL;
  END;

  BEGIN
    DROP POLICY IF EXISTS "Allow service role to insert users" ON public.users;
  EXCEPTION
    WHEN undefined_object THEN
      -- Policy doesn't exist, continue
      NULL;
  END;

  -- Create RLS policies for listings
  CREATE POLICY "Owners can insert their own listings" ON public.listings
    FOR INSERT WITH CHECK (auth.uid() = owner_id);

  CREATE POLICY "Owners can update their own listings" ON public.listings
    FOR UPDATE USING (auth.uid() = owner_id);

  CREATE POLICY "Owners can delete their own listings" ON public.listings
    FOR DELETE USING (auth.uid() = owner_id);

  -- Create RLS policies for users
  CREATE POLICY "Users can view their own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

  CREATE POLICY "Users can update their own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

  CREATE POLICY "Anyone can view public user info" ON public.users
    FOR SELECT USING (true);

  -- Create policy for service role
  CREATE POLICY "Allow service role to insert users" ON public.users
    FOR INSERT TO service_role
    WITH CHECK (true);
END $$;

-- Ensure RLS is enabled
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create a trigger function to keep 'name' and 'full_name' synchronized
CREATE OR REPLACE FUNCTION sync_user_name_fields()
RETURNS TRIGGER AS $$
BEGIN
  -- If name is changed but full_name is not, update full_name
  IF NEW.name IS DISTINCT FROM OLD.name AND 
     (OLD.full_name IS NULL OR OLD.full_name = OLD.name OR TG_OP = 'INSERT') THEN
    NEW.full_name := NEW.name;
  END IF;
  
  -- If full_name is changed but name is not, update name
  IF NEW.full_name IS DISTINCT FROM OLD.full_name AND 
     (OLD.name IS NULL OR OLD.name = OLD.full_name OR TG_OP = 'INSERT') THEN
    NEW.name := NEW.full_name;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply the trigger to the users table
DROP TRIGGER IF EXISTS sync_user_names ON public.users;
CREATE TRIGGER sync_user_names
    BEFORE INSERT OR UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION sync_user_name_fields();

-- Ensure the updated_at column is properly managed
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at on users and listings tables
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_listings_updated_at 
    BEFORE UPDATE ON public.listings 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA storage TO anon, authenticated;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA storage TO anon, authenticated;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA storage TO anon, authenticated;

-- Correct syntax for storage object privileges
GRANT SELECT ON ALL TABLES IN SCHEMA storage TO anon, authenticated;
GRANT INSERT ON ALL TABLES IN SCHEMA storage TO anon, authenticated;
GRANT UPDATE ON ALL TABLES IN SCHEMA storage TO anon, authenticated;
GRANT DELETE ON ALL TABLES IN SCHEMA storage TO anon, authenticated;

SELECT 'Database schema updated successfully!' as message;