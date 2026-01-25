# DZ-RentIt API Documentation

## Authentication

### Register User
- **Endpoint**: `POST /api/auth/register`
- **Body**: 
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "fullName": "John Doe",
    "userType": "renter" or "owner"
  }
  ```
- **Response**: `{ success: true, user: {...} }`

### Login User
- **Endpoint**: `POST /api/auth/login`
- **Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response**: `{ success: true, user: {...} }`

### Get Current Session
- **Endpoint**: `GET /api/auth/session`
- **Response**: `{ user: {...} }` or `{ user: null }`

### Logout
- **Endpoint**: `POST /api/auth/logout`
- **Response**: `{ success: true }`

## Listings

### Get All Listings
- **Endpoint**: `GET /api/listings?limit=10&offset=0&category=Camera&minPrice=100&maxPrice=1000&city=Algiers`
- **Response**: `{ listings: [...], total: number }`

### Create Listing
- **Endpoint**: `POST /api/listings`
- **Body**:
  ```json
  {
    "title": "Camera",
    "description": "Description",
    "category": "Camera",
    "price_per_day": 1000,
    "location": "Address",
    "city": "Algiers",
    "images": ["url1", "url2"],
    "condition": "Good"
  }
  ```
- **Response**: `{ listing: {...} }`

### Get Listing Details
- **Endpoint**: `GET /api/listings/{id}`
- **Response**: `{ listing: {...} }`

### Update Listing
- **Endpoint**: `PUT /api/listings/{id}`
- **Body**: Any fields to update
- **Response**: `{ listing: {...} }`

### Delete Listing
- **Endpoint**: `DELETE /api/listings/{id}`
- **Response**: `{ success: true }`

## Reservations

### Get User Reservations
- **Endpoint**: `GET /api/reservations?userType=renter` or `?userType=owner`
- **Response**: `{ reservations: [...] }`

### Create Reservation
- **Endpoint**: `POST /api/reservations`
- **Body**:
  ```json
  {
    "listing_id": "listing-id",
    "rental_start_date": "2025-02-15",
    "rental_end_date": "2025-02-17",
    "insurance_option": true
  }
  ```
- **Response**: `{ reservation: {...} }`

### Get Reservation Details
- **Endpoint**: `GET /api/reservations/{id}`
- **Response**: `{ reservation: {...} }`

### Update Reservation Status
- **Endpoint**: `PUT /api/reservations/{id}`
- **Body**: `{ status: "confirmed" | "rejected" | "completed" | "cancelled" }`
- **Response**: `{ reservation: {...} }`

## Reviews

### Get Listing Reviews
- **Endpoint**: `GET /api/reviews?listing_id={id}`
- **Response**: `{ reviews: [...] }`

### Create Review
- **Endpoint**: `POST /api/reviews`
- **Body**:
  ```json
  {
    "listing_id": "listing-id",
    "rating": 5,
    "comment": "Great item!"
  }
  ```
- **Response**: `{ review: {...} }`

## Payments

### Create Checkout Session
- **Endpoint**: `POST /api/payment/create-checkout`
- **Body**:
  ```json
  {
    "reservation_id": "reservation-id",
    "amount": 5000,
    "customer_name": "John Doe",
    "customer_email": "john@example.com"
  }
  ```
- **Response**: `{ checkout_url: "https://..." }`

### Payment Webhook
- **Endpoint**: `POST /api/payment/webhook`
- **Note**: Called by Chargily on payment completion

## Error Handling

All endpoints return error responses in the format:
```json
{
  "error": "Error message"
}
```

Common HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `404`: Not Found
- `409`: Conflict (e.g., booking overlap)
- `500`: Server Error

## Authentication

All endpoints except login/register require a valid session cookie (`user_id`).

## Rate Limiting

Implement rate limiting on production:
- Login attempts: 5 per minute per IP
- API calls: 100 per minute per user
