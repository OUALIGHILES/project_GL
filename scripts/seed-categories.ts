import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function seedCategories() {
  const categories = [
    { name: 'Electronics' },
    { name: 'Furniture' },
    { name: 'Vehicles' },
    { name: 'Clothing' },
    { name: 'Sports Equipment' },
    { name: 'Books' },
    { name: 'Other' },
  ]

  for (const category of categories) {
    const { data, error } = await supabase
      .from('categories')
      .insert([category])
      .select()
      .single()

    if (error && error.code !== '23505') { // Ignore duplicate key errors
      console.error(`Error inserting category ${category.name}:`, error)
    } else if (data) {
      console.log(`Category ${category.name} inserted with ID: ${data.id}`)
    } else {
      console.log(`Category ${category.name} already exists`)
    }
  }
}

if (require.main === module) {
  seedCategories().catch(console.error)
}