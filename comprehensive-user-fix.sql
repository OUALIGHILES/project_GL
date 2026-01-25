-- Comprehensive fix for the users table to handle both 'name' and 'full_name' columns
-- This ensures compatibility with the application code

-- Add the 'name' column to the users table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='name') THEN
    ALTER TABLE public.users ADD COLUMN name TEXT;
  END IF;
END $$;

-- Add the 'full_name' column to the users table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='full_name') THEN
    ALTER TABLE public.users ADD COLUMN full_name TEXT;
  END IF;
END $$;

-- Synchronize the 'name' and 'full_name' columns to ensure consistency
UPDATE public.users SET 
  name = COALESCE(name, full_name, email),
  full_name = COALESCE(full_name, name, email)
WHERE name IS NOT NULL OR full_name IS NOT NULL;

-- If both are null, set them to the email
UPDATE public.users SET 
  name = email,
  full_name = email
WHERE name IS NULL AND full_name IS NULL;

-- Add other missing columns that might be expected by the application
DO $$
BEGIN
  -- Add rating_avg column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='rating_avg') THEN
    ALTER TABLE public.users ADD COLUMN rating_avg NUMERIC(3,2) DEFAULT 0;
  END IF;
  
  -- Add total_ratings column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='total_ratings') THEN
    ALTER TABLE public.users ADD COLUMN total_ratings INTEGER DEFAULT 0;
  END IF;
  
  -- Add phone column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='phone') THEN
    ALTER TABLE public.users ADD COLUMN phone TEXT;
  END IF;
  
  -- Add bio column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='bio') THEN
    ALTER TABLE public.users ADD COLUMN bio TEXT;
  END IF;
  
  -- Add address column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='address') THEN
    ALTER TABLE public.users ADD COLUMN address TEXT;
  END IF;
END $$;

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

-- Update the RLS policies to allow the application to create user profiles
CREATE POLICY "Allow service role to insert users" ON public.users
  FOR INSERT TO service_role
  WITH CHECK (true);

-- Ensure the existing RLS policies are in place
CREATE POLICY "Users can view their own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Anyone can view public user info" ON public.users
  FOR SELECT USING (true);

-- Make sure RLS is enabled
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;