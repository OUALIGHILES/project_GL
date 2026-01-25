#!/bin/bash
# Script to commit and push changes to GitHub

echo "Adding all changes to git..."
git add .

echo "Committing changes..."
git commit -m "Fix: Resolve user profile creation error and listing API issues

- Fixed missing password_hash and user_type fields in user profile creation
- Added proper initialization of Supabase client in listings/[id]/route.ts GET method
- Updated all API routes to include required fields for user creation
- Fixed database schema to allow proper defaults for required columns"

echo "Pushing changes to GitHub..."
git push origin main

echo "Changes pushed successfully!"