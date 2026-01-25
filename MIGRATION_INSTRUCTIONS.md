# Supabase Migration Instructions

## Step 1: Run the SQL Migration in Supabase Dashboard

1. Go to your Supabase dashboard: https://supabase.com/dashboard/project/rltnapvqbdzxmboelxxi
2. Navigate to the "SQL Editor" tab
3. Copy and paste the following SQL commands:
```sql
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
```

4. Click "Run" to execute the commands

## Step 2: Configure Storage Bucket

1. Go to the "Storage" tab in your Supabase dashboard
2. Click "New bucket"
3. Enter the following details:
   - Name: `listing-images`
   - ID: `listing-images`
   - Public: Yes
   - File size limit: 5MB (5242880 bytes)
   - Allowed MIME types: image/png, image/jpeg, image/webp, image/gif

## Step 3: Enable Row Level Security (RLS)

1. Go to the "Table Editor" tab
2. For the `listings` table, make sure RLS is enabled
3. The policies were created in Step 1, but verify they exist

## Step 4: Verify Migration

After completing the above steps, your database will be fully migrated with:
- ✅ Location columns (address, city, country) added to listings
- ✅ Additional columns (address, phone, bio) added to users
- ✅ Indexes created for better performance
- ✅ RLS policies configured for security
- ✅ Default categories inserted
- ✅ Storage bucket configured for images

## Alternative: Using Supabase CLI

If you prefer using the CLI, run:
```bash
supabase db push
```

After running the migration, you can test your application with the updated schema.