-- Fix the users table to add the missing 'name' column
-- This is required by the application code which expects a 'name' column

-- Add the 'name' column to the users table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='name') THEN
    -- Add the 'name' column
    ALTER TABLE public.users ADD COLUMN name TEXT;
    
    -- Populate the 'name' column with values from 'full_name' if it exists
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='full_name') THEN
      UPDATE public.users SET name = full_name WHERE name IS NULL;
    ELSE
      -- If full_name doesn't exist, use email as fallback
      UPDATE public.users SET name = email WHERE name IS NULL;
    END IF;
  END IF;
END $$;

-- Also add other missing columns that might be expected by the application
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

-- Update the RLS policies to allow the application to create user profiles
-- Ensure the policy allows insertion by the service role
CREATE POLICY "Allow service role to insert users" ON public.users
  FOR INSERT TO service_role
  WITH CHECK (true);

-- Make sure RLS is enabled
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;