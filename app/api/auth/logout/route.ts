import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ success: true })

  // Clear the user_id cookie
  response.cookies.set('user_id', '', {
    httpOnly: true,
    expires: new Date(0),
  })

  return response
}
