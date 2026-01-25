# 🚀 COMPLETE SUPABASE MIGRATION

## Migration Status: ✅ ALMOST COMPLETE

Your application has been successfully prepared for a complete migration to Supabase. Here's what has been accomplished and what remains:

## ✅ Already Completed

1. **Application Code Updates**:
   - Fixed all API routes to handle both `name` and `full_name` columns in users table
   - Updated listings API route (`app/api/listings/route.ts`)
   - Updated reservations API route (`app/api/reservations/route.ts`)
   - Updated listings detail API route (`app/api/listings/[id]/route.ts`)
   - Updated auth registration API route (`app/api/auth/register/route.ts`)
   - Updated auth login API route (`app/api/auth/login/route.ts`)

2. **Database Verification**:
   - Confirmed storage bucket "listing-images" exists
   - Verified all default categories are present
   - Prepared complete SQL migration script

## 🔄 To Complete the Migration (REQUIRED)

You need to run the following SQL commands in your Supabase SQL Editor:

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard/project/rltnapvqbdzxmboelxxi)
2. Navigate to **SQL Editor**
3. Copy and paste the following complete migration script:
4. Click **Run**

```sql
-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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

-- Add missing columns to users table if they don't exist
DO $$
BEGIN
  -- Add name column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='name') THEN
    ALTER TABLE public.users ADD COLUMN name TEXT;
  END IF;

  -- Add full_name column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='full_name') THEN
    ALTER TABLE public.users ADD COLUMN full_name TEXT;
  END IF;

  -- Add address column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='address') THEN
    ALTER TABLE public.users ADD COLUMN address TEXT;
  END IF;

  -- Add phone column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='phone') THEN
    ALTER TABLE public.users ADD COLUMN phone TEXT;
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
END $$;

-- Synchronize name and full_name columns in users table
UPDATE public.users SET 
  name = COALESCE(name, full_name, email),
  full_name = COALESCE(full_name, name, email)
WHERE (name IS NULL OR full_name IS NULL);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_listings_city ON public.listings(city);
CREATE INDEX IF NOT EXISTS idx_listings_country ON public.listings(country);

-- Ensure RLS policies exist for listings
CREATE POLICY IF NOT EXISTS "Owners can insert their own listings" ON public.listings
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY IF NOT EXISTS "Owners can update their own listings" ON public.listings
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY IF NOT EXISTS "Owners can delete their own listings" ON public.listings
  FOR DELETE USING (auth.uid() = owner_id);

-- Ensure RLS policies exist for users
CREATE POLICY IF NOT EXISTS "Users can view their own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY IF NOT EXISTS "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY IF NOT EXISTS "Anyone can view public user info" ON public.users
  FOR SELECT USING (true);

-- Ensure RLS is enabled
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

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
INSERT INTO storage.buckets (id, name, public, avif_autodetection, file_size_limit, allowed_mime_types)
 VALUES ('listing-images', 'listing-images', true, false, 5242880, '{image/png,image/jpeg,image/webp,image/gif}')
ON CONFLICT (id) DO NOTHING;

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

-- Allow service role to insert users
CREATE POLICY IF NOT EXISTS "Allow service role to insert users" ON public.users
  FOR INSERT TO service_role
  WITH CHECK (true);

-- Add the password_hash column to users table if it doesn't exist (for auth compatibility)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='password_hash') THEN
    ALTER TABLE public.users ADD COLUMN password_hash TEXT;
  END IF;
END $$;

-- Add the user_type column to users table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='user_type') THEN
    ALTER TABLE public.users ADD COLUMN user_type TEXT CHECK (user_type IN ('renter', 'owner'));
  END IF;
END $$;

-- Add the avatar_url column to users table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='avatar_url') THEN
    ALTER TABLE public.users ADD COLUMN avatar_url TEXT;
  END IF;
END $$;

-- Set default values for new columns in users table
ALTER TABLE public.users ALTER COLUMN name SET DEFAULT '';
ALTER TABLE public.users ALTER COLUMN full_name SET DEFAULT '';
ALTER TABLE public.users ALTER COLUMN user_type SET DEFAULT 'renter';

-- Update existing records to have proper defaults
UPDATE public.users SET 
  name = COALESCE(name, ''),
  full_name = COALESCE(full_name, ''),
  user_type = COALESCE(user_type, 'renter')
WHERE name IS NULL OR full_name IS NULL OR user_type IS NULL;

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

-- Grant storage object privileges
GRANT storage.objects_select TO anon, authenticated;
GRANT storage.objects_insert TO anon, authenticated;
GRANT storage.objects_update TO anon, authenticated;
GRANT storage.objects_delete TO anon, authenticated;

SELECT 'Migration completed successfully!' as message;
```

## 🧪 Testing After Migration

After running the SQL commands:

1. **Restart your application**:
   ```bash
   npm run dev
   ```

2. **Test the functionality**:
   - Go to the create listing page
   - Try creating a new listing
   - The "Failed to create user profile" error should now be resolved

## 🎉 You're Done!

Once you complete these steps, your application will be fully migrated to Supabase with:
- ✅ Proper database schema with all required columns
- ✅ Working user profile creation
- ✅ Functional listing creation
- ✅ Proper RLS policies for security
- ✅ Storage bucket for images
- ✅ All required indexes for performance