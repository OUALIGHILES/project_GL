# DZ-RentIt Setup Guide

## Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Chargily account (for payments)

## Installation

### 1. Clone Repository
```bash
git clone <repository-url>
cd dz-rentit
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup

Create a `.env.local` file with the following variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Chargily Payments
NEXT_PUBLIC_CHARGILY_PUBLIC_KEY=your-chargily-public-key
CHARGILY_SECRET_KEY=your-chargily-secret-key

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Database Setup

The database migrations run automatically on first deployment. To manually run migrations:

```bash
npm run migrate
```

### 5. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## Configuration

### Supabase Configuration

1. Create a new Supabase project
2. Enable authentication (Email/Password)
3. Go to SQL Editor and run the migration script in `/scripts/001_init_schema.sql`
4. Enable Row Level Security (RLS) for all tables
5. Copy the API URL and keys to `.env.local`

### Chargily Configuration

1. Sign up for Chargily account
2. Get API keys from Chargily dashboard
3. Configure webhook endpoint: `{APP_URL}/api/payment/webhook`
4. Add keys to `.env.local`

## Project Structure

```
/app
  /auth - Authentication pages
  /listing - Listing detail pages
  /search - Search and browse pages
  /dashboard - User dashboards (owner/renter)
  /checkout - Payment checkout
  /payment - Payment success/failure pages
  /api - API routes and handlers

/components - React components
/hooks - Custom hooks
/lib - Utilities and helpers
/scripts - Database migrations
/docs - Documentation
```

## Database Schema

### Users Table
- id (UUID)
- email (String, unique)
- password_hash (String)
- full_name (String)
- user_type (Enum: 'renter', 'owner')
- avatar_url (String, nullable)
- created_at (Timestamp)
- updated_at (Timestamp)

### Listings Table
- id (UUID)
- owner_id (UUID, FK to users)
- title (String)
- description (Text)
- category (String)
- price_per_day (Decimal)
- location (String)
- city (String)
- images (Array)
- condition (String)
- is_active (Boolean)
- created_at (Timestamp)
- updated_at (Timestamp)

### Reservations Table
- id (UUID)
- listing_id (UUID, FK to listings)
- renter_id (UUID, FK to users)
- rental_start_date (Date)
- rental_end_date (Date)
- total_price (Decimal)
- insurance_option (Boolean)
- status (Enum: 'pending', 'confirmed', 'rejected', 'completed', 'cancelled')
- created_at (Timestamp)
- updated_at (Timestamp)

### Reviews Table
- id (UUID)
- listing_id (UUID, FK to listings)
- reviewer_id (UUID, FK to users)
- rating (Integer, 1-5)
- comment (Text)
- created_at (Timestamp)

### Payments Table
- id (UUID)
- reservation_id (UUID, FK to reservations)
- amount (Decimal)
- status (Enum: 'pending', 'completed', 'failed')
- payment_method (String)
- payment_id (String, nullable)
- created_at (Timestamp)
- updated_at (Timestamp)

## Common Issues

### Supabase Connection Error
- Verify `NEXT_PUBLIC_SUPABASE_URL` and keys are correct
- Check that Supabase project is active
- Test connection in Supabase dashboard

### Payment Integration Issues
- Verify Chargily API keys are correct
- Check webhook endpoint is accessible
- Test with Chargily sandbox environment first

### CORS Issues
- Add your domain to Supabase allowed origins
- Check API endpoint configuration

## Performance Optimization

1. Enable image optimization in Next.js
2. Implement database indexes on frequently queried fields
3. Use caching for listings and reviews
4. Implement pagination for large result sets

## Security Checklist

- [ ] Enable HTTPS in production
- [ ] Set secure session cookies
- [ ] Implement rate limiting
- [ ] Add CSRF protection
- [ ] Validate all user inputs
- [ ] Enable RLS on all database tables
- [ ] Store sensitive data in environment variables
- [ ] Implement proper error handling
- [ ] Add logging and monitoring
- [ ] Regular security audits

## Deployment

### Vercel Deployment

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy on push to main branch

### Self-Hosted Deployment

Refer to `/docker/README.md` for Docker setup instructions.

## Support

For issues or questions:
- Check existing documentation in `/docs`
- Review API documentation in `/docs/API.md`
- Check GitHub issues
- Contact support team
