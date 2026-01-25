import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function registerUser(email: string, password: string, fullName: string, userType: 'renter' | 'owner') {
  try {
    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single()

    if (existingUser) {
      return { error: 'User already exists' }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user in Supabase
    const { data: newUser, error } = await supabase
      .from('users')
      .insert([
        {
          email,
          password_hash: hashedPassword,
          full_name: fullName,
          user_type: userType,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ])
      .select()
      .single()

    if (error) {
      return { error: error.message }
    }

    return { success: true, user: newUser }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Registration failed' }
  }
}

export async function loginUser(email: string, password: string) {
  try {
    // Get user
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single()

    if (error || !user) {
      return { error: 'Invalid email or password' }
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash)

    if (!passwordMatch) {
      return { error: 'Invalid email or password' }
    }

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        user_type: user.user_type,
      },
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Login failed' }
  }
}

export async function getUserById(userId: string) {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      return { error: error.message }
    }

    return { user }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Failed to fetch user' }
  }
}
