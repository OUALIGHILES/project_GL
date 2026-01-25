# DZ-RentIt Testing Guide

## Test Structure

```
/__tests__
  /api - API route tests
  /lib - Utility function tests
  /hooks - React hook tests
  /integration - End-to-end tests
```

## Unit Tests

### Authentication Tests

**File**: `/__tests__/api/auth.test.ts`

```typescript
describe('Authentication API', () => {
  it('should register a new user', async () => {
    const response = await POST('/api/auth/register', {
      email: 'test@example.com',
      password: 'password123',
      fullName: 'Test User',
      userType: 'renter'
    })
    expect(response.status).toBe(201)
    expect(response.body.user).toBeDefined()
  })

  it('should reject duplicate email', async () => {
    // First registration
    await POST('/api/auth/register', { ... })
    // Duplicate
    const response = await POST('/api/auth/register', { ... })
    expect(response.status).toBe(400)
  })

  it('should login with valid credentials', async () => {
    const response = await POST('/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    })
    expect(response.status).toBe(200)
    expect(response.body.user).toBeDefined()
  })

  it('should reject invalid credentials', async () => {
    const response = await POST('/api/auth/login', {
      email: 'test@example.com',
      password: 'wrongpassword'
    })
    expect(response.status).toBe(401)
  })
})
```

### Listing Tests

**File**: `/__tests__/api/listings.test.ts`

```typescript
describe('Listings API', () => {
  it('should fetch all listings', async () => {
    const response = await GET('/api/listings')
    expect(response.status).toBe(200)
    expect(Array.isArray(response.body.listings)).toBe(true)
  })

  it('should filter listings by category', async () => {
    const response = await GET('/api/listings?category=Camera')
    expect(response.status).toBe(200)
    response.body.listings.forEach(listing => {
      expect(listing.category).toBe('Camera')
    })
  })

  it('should create listing as owner', async () => {
    const response = await POST('/api/listings', {
      title: 'Test Listing',
      description: 'Test',
      category: 'Camera',
      price_per_day: 1000,
      location: 'Algiers',
      city: 'Algiers'
    }, { authenticate: true, userType: 'owner' })
    expect(response.status).toBe(201)
  })

  it('should prevent non-owners from updating listing', async () => {
    const response = await PUT('/api/listings/1', {
      title: 'Updated'
    }, { authenticate: true, userId: 'different-user' })
    expect(response.status).toBe(401)
  })
})
```

### Reservation Tests

**File**: `/__tests__/api/reservations.test.ts`

```typescript
describe('Reservations API', () => {
  it('should create reservation', async () => {
    const response = await POST('/api/reservations', {
      listing_id: 'listing-1',
      rental_start_date: '2025-02-15',
      rental_end_date: '2025-02-17'
    }, { authenticate: true })
    expect(response.status).toBe(201)
  })

  it('should prevent overlapping reservations', async () => {
    // First reservation
    await POST('/api/reservations', {
      listing_id: 'listing-1',
      rental_start_date: '2025-02-15',
      rental_end_date: '2025-02-17'
    })
    // Overlapping reservation
    const response = await POST('/api/reservations', {
      listing_id: 'listing-1',
      rental_start_date: '2025-02-16',
      rental_end_date: '2025-02-18'
    })
    expect(response.status).toBe(409)
  })

  it('should update reservation status', async () => {
    const response = await PUT('/api/reservations/res-1', {
      status: 'confirmed'
    }, { authenticate: true, userType: 'owner' })
    expect(response.status).toBe(200)
  })
})
```

## Integration Tests

### Booking Flow

**File**: `/__tests__/integration/booking.test.ts`

```typescript
describe('Booking Flow', () => {
  it('should complete full booking workflow', async () => {
    // 1. Register renter
    const renterReg = await registerUser('renter@test.com', 'renter')
    
    // 2. Login as renter
    const renterSession = await loginUser('renter@test.com', 'renter')
    
    // 3. Create reservation
    const reservation = await POST('/api/reservations', {
      listing_id: 'listing-1',
      rental_start_date: '2025-02-15',
      rental_end_date: '2025-02-17',
      insurance_option: true
    }, { session: renterSession })
    expect(reservation.status).toBe(201)
    
    // 4. Create checkout
    const checkout = await POST('/api/payment/create-checkout', {
      reservation_id: reservation.body.reservation.id,
      amount: reservation.body.reservation.total_price
    }, { session: renterSession })
    expect(checkout.status).toBe(200)
    
    // 5. Simulate payment webhook
    const webhook = await POST('/api/payment/webhook', {
      metadata: { reservation_id: reservation.body.reservation.id },
      status: 'success'
    })
    expect(webhook.status).toBe(200)
    
    // 6. Verify reservation is confirmed
    const updated = await GET(`/api/reservations/${reservation.body.reservation.id}`)
    expect(updated.body.reservation.status).toBe('confirmed')
  })
})
```

## Performance Tests

### Load Testing

```bash
# Using Apache Bench
ab -n 1000 -c 10 http://localhost:3000/api/listings

# Using wrk
wrk -t4 -c100 -d30s http://localhost:3000/api/listings
```

### Database Query Performance

- Monitor query execution times
- Ensure indexes are being used
- Optimize N+1 queries

## Security Tests

### Input Validation

- Test SQL injection attempts
- Test XSS payloads
- Test CSRF attacks
- Test authentication bypass

### Authorization Tests

- Verify users can't access other users' data
- Test role-based access control
- Verify payment authorization

## Running Tests

```bash
# Run all tests
npm run test

# Run specific test file
npm run test -- auth.test.ts

# Run with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch

# Run E2E tests
npm run test:e2e
```

## Test Data

Create seed data for testing:

```typescript
// seed.ts
export async function seedTestData() {
  // Create test users
  const renter = await createUser({
    email: 'renter@test.com',
    fullName: 'Test Renter',
    userType: 'renter'
  })
  
  const owner = await createUser({
    email: 'owner@test.com',
    fullName: 'Test Owner',
    userType: 'owner'
  })
  
  // Create test listings
  await createListing({
    owner_id: owner.id,
    title: 'Test Camera',
    category: 'Camera',
    price_per_day: 1000
  })
}
```

## Debugging Tests

Add debug output:
```typescript
import { debug } from 'debug'
const log = debug('app:test')

log('Test data:', testData)
```

View logs while running tests:
```bash
DEBUG=app:test npm run test
```

## CI/CD Integration

Configure GitHub Actions or similar:

```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: 18
      - run: npm install
      - run: npm run test:ci
      - run: npm run test:e2e
```

## Coverage Requirements

- Statements: 80%
- Branches: 75%
- Functions: 80%
- Lines: 80%
