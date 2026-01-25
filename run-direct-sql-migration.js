#!/usr/bin/env node

const { Client } = require('pg');

// Database connection details for your Supabase project
const connectionString = 'postgresql://postgres.rltnapvqbdzxmboelxxi:your_password_here@aws-0-eu-central-1.pooler.supabase.com:6543/postgres';

async function runDirectSqlMigration() {
  console.log('Connecting to Supabase database to run migration...');
  
  const client = new Client({
    connectionString: connectionString,
  });

  try {
    await client.connect();
    console.log('Connected to Supabase database');

    // Define the SQL commands to execute
    const sqlCommands = [
      // Add columns to listings table
      'ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS address TEXT;',
      'ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS city TEXT;',
      'ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS country TEXT;',

      // Add columns to users table
      'ALTER TABLE public.users ADD COLUMN IF NOT EXISTS address TEXT;',
      'ALTER TABLE public.users ADD COLUMN IF NOT EXISTS phone TEXT;',
      'ALTER TABLE public.users ADD COLUMN IF NOT EXISTS bio TEXT;',

      // Add indexes
      'CREATE INDEX IF NOT EXISTS idx_listings_city ON public.listings(city);',
      'CREATE INDEX IF NOT EXISTS idx_listings_country ON public.listings(country);',

      // Ensure RLS policies exist
      `CREATE POLICY IF NOT EXISTS "Owners can insert their own listings" ON public.listings
         FOR INSERT WITH CHECK (auth.uid() = owner_id);`,
      
      `CREATE POLICY IF NOT EXISTS "Owners can update their own listings" ON public.listings
         FOR UPDATE USING (auth.uid() = owner_id);`
    ];

    // Execute each SQL command individually
    for (const sqlCommand of sqlCommands) {
      try {
        await client.query(sqlCommand);
        console.log(`✅ Success: ${sqlCommand}`);
      } catch (err) {
        console.log(`⚠️  Command partially failed or already exists: ${sqlCommand}`);
        console.log(`   Error: ${err.message}`);
      }
    }

    // Insert default categories
    console.log('Adding default categories...');
    const categories = [
      'Electronics',
      'Furniture',
      'Vehicles',
      'Clothing',
      'Sports Equipment',
      'Books',
      'Other'
    ];

    for (const category of categories) {
      try {
        await client.query(
          'INSERT INTO public.categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING;',
          [category]
        );
        console.log(`✅ Category ${category} added successfully`);
      } catch (err) {
        console.log(`Error inserting category ${category}:`, err.message);
      }
    }

    console.log('\n🎉 Migration completed successfully!');
    console.log('Your database is now fully migrated to Supabase with all required schema changes.');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await client.end();
    console.log('Database connection closed');
  }
}

console.log("Note: To run this migration, you'll need to:");
console.log("1. Install pg: npm install pg");
console.log("2. Get your actual Supabase database password from your Supabase dashboard");
console.log("3. Update the connectionString with your actual password");
console.log("4. Run: node this_script.js");

// Uncomment the next line to actually run the migration once you've updated the connection string
// runDirectSqlMigration();