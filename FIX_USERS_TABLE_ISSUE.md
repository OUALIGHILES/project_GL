# 🔧 FIXED: Supabase Users Table Issue

## Problem Identified
The application was failing to create user profiles when creating listings because:
- The application code expected a `name` column in the `users` table
- The actual Supabase database had a `full_name` column but not a `name` column
- This caused the "Could not find the 'name' column of 'users' in the schema cache" error

## Solution Applied

### 1. Updated Application Code
Modified all API routes to insert both `name` and `full_name` columns:
- `app/api/listings/route.ts` - Line ~230
- `app/api/reservations/route.ts` - Line ~258
- `app/api/listings/[id]/route.ts` - Line ~224
- `app/api/auth/register/route.ts` - Line ~76
- `app/api/auth/login/route.ts` - Line ~64

### 2. Database Schema Fix
Created comprehensive SQL script (`comprehensive-user-fix.sql`) that:
- Adds the missing `name` column to the users table if it doesn't exist
- Adds the `full_name` column if it doesn't exist
- Synchronizes values between `name` and `full_name` columns
- Adds other missing columns (rating_avg, total_ratings, phone, bio, address)
- Creates a trigger to keep `name` and `full_name` synchronized
- Updates RLS policies to allow service role operations

## How to Complete the Fix

### Option 1: Run the SQL Script (Recommended)
1. Go to your [Supabase Dashboard](https://supabase.com/dashboard/project/rltnapvqbdzxmboelxxi/sql-editor)
2. Copy and paste the content of `comprehensive-user-fix.sql`
3. Click "Run" to execute the script

### Option 2: Manual SQL Commands
Run these commands in your Supabase SQL Editor:

```sql
-- Add missing columns to users table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='name') THEN
    ALTER TABLE public.users ADD COLUMN name TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='full_name') THEN
    ALTER TABLE public.users ADD COLUMN full_name TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='rating_avg') THEN
    ALTER TABLE public.users ADD COLUMN rating_avg NUMERIC(3,2) DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='total_ratings') THEN
    ALTER TABLE public.users ADD COLUMN total_ratings INTEGER DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='phone') THEN
    ALTER TABLE public.users ADD COLUMN phone TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='bio') THEN
    ALTER TABLE public.users ADD COLUMN bio TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='address') THEN
    ALTER TABLE public.users ADD COLUMN address TEXT;
  END IF;
END $$;

-- Synchronize name and full_name columns
UPDATE public.users SET 
  name = COALESCE(name, full_name, email),
  full_name = COALESCE(full_name, name, email);

-- Create trigger to keep name and full_name synchronized
CREATE OR REPLACE FUNCTION sync_user_name_fields()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.name IS DISTINCT FROM OLD.name AND 
     (OLD.full_name IS NULL OR OLD.full_name = OLD.name OR TG_OP = 'INSERT') THEN
    NEW.full_name := NEW.name;
  END IF;
  
  IF NEW.full_name IS DISTINCT FROM OLD.full_name AND 
     (OLD.name IS NULL OR OLD.name = OLD.full_name OR TG_OP = 'INSERT') THEN
    NEW.name := NEW.full_name;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS sync_user_names ON public.users;
CREATE TRIGGER sync_user_names
    BEFORE INSERT OR UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION sync_user_name_fields();

-- Ensure RLS policies are in place
CREATE POLICY "Allow service role to insert users" ON public.users
  FOR INSERT TO service_role
  WITH CHECK (true);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
```

## Environment Variables Required
Make sure these environment variables are set in your deployment:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key

## Testing
After applying the fix:
1. Restart your development server: `npm run dev`
2. Try creating a new listing again
3. The error should be resolved

## Additional Notes
- The application now handles both `name` and `full_name` columns consistently
- A trigger ensures the two name fields stay synchronized
- All existing API routes have been updated to work with the corrected schema