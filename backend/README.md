# E-Garage Backend API

A comprehensive MERN stack backend for an E-Garage application that connects car owners with service providers.

## Features

- **User Authentication**: JWT-based authentication with role-based access control
- **User Roles**: User, Provider, Admin
- **Service Management**: CRUD operations for garage services
- **Booking System**: Complete booking lifecycle management
- **MongoDB Integration**: Full database integration with Mongoose ODM

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory and configure environment variables
4. Start MongoDB service
5. Run the development server:
   ```bash
   npm run dev
   ```

## Environment Variables

Create a `.env` file with the following variables:

```env
NODE_ENV=development
PORT=3000
MONGO_URI=mongodb://localhost:27017/e-garage
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
```

## API Endpoints

### Authentication

#### User Registration
```http
POST /api/auth/register-user
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "9876543210",
  "city": "Delhi",
  "address": "123 Main St"
}
```

#### User Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Provider Registration
```http
POST /api/auth/register-provider
Content-Type: application/json

{
  "name": "Garage Owner",
  "email": "garage@example.com",
  "password": "password123",
  "phone": "9876543211",
  "city": "Mumbai",
  "address": "456 Service Lane"
}
```

#### Provider Login
```http
POST /api/auth/login-provider
Content-Type: application/json

{
  "email": "garage@example.com",
  "password": "password123"
}
```

#### Admin Registration
```http
POST /api/auth/register-admin
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "password123",
  "phone": "9876543214",
  "city": "Delhi",
  "address": "789 Admin Blvd"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Services

#### Get All Services
```http
GET /api/services?page=1&limit=10&category=Maintenance&search=oil
```

#### Get Service by ID
```http
GET /api/services/:id
```

#### Create Service (Provider/Admin)
```http
POST /api/services
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Oil Change",
  "description": "Complete oil change service",
  "price": 500,
  "duration": 30,
  "category": "Maintenance"
}
```

#### Update Service (Provider/Admin)
```http
PUT /api/services/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Premium Oil Change",
  "price": 600
}
```

#### Delete Service (Admin)
```http
DELETE /api/services/:id
Authorization: Bearer <token>
```

### Bookings

#### Get User Bookings
```http
GET /api/bookings/user?page=1&limit=10&status=pending
Authorization: Bearer <token>
```

#### Get Provider Bookings
```http
GET /api/bookings/provider?page=1&limit=10&status=confirmed
Authorization: Bearer <token>
```

#### Get All Bookings (Admin)
```http
GET /api/bookings/all?page=1&limit=10
Authorization: Bearer <token>
```

#### Create Booking
```http
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "serviceId": "60d5ecb74b24c72b8c8b4567",
  "providerId": "60d5ecb74b24c72b8c8b4568",
  "date": "2026-04-15",
  "time": "10:00",
  "notes": "Please check brake pads too",
  "vehicleDetails": {
    "make": "Toyota",
    "model": "Camry",
    "year": 2020,
    "licensePlate": "ABC123"
  }
}
```

#### Update Booking Status
```http
PUT /api/bookings/status/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "confirmed"
}
```

#### Cancel Booking
```http
PUT /api/bookings/cancel/:id
Authorization: Bearer <token>
```

#### Delete Booking (Admin)
```http
DELETE /api/bookings/:id
Authorization: Bearer <token>
```

## User Roles & Permissions

### User
- Register and login
- View services
- Create bookings
- View own bookings
- Cancel own bookings

### Provider
- All user permissions
- Register as provider
- Create and manage own services
- View bookings for their services
- Update booking status

### Admin
- All permissions
- Register other admins
- View all bookings
- Delete any service or booking
- Manage all users

## Data Models

### User
```javascript
{
  name: String,
  email: String,
  password: String, // Hashed
  role: "user" | "provider" | "admin",
  phone: String,
  city: String,
  address: String,
  isActive: Boolean,
  profileImage: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Service
```javascript
{
  name: String,
  description: String,
  price: Number,
  duration: Number, // in minutes
  category: String,
  image: String,
  isActive: Boolean,
  createdBy: ObjectId, // Reference to User
  createdAt: Date,
  updatedAt: Date
}
```

### Booking
```javascript
{
  user: ObjectId, // Reference to User
  service: ObjectId, // Reference to Service
  provider: ObjectId, // Reference to User
  date: Date,
  time: String,
  status: "pending" | "confirmed" | "in-progress" | "completed" | "cancelled",
  notes: String,
  totalPrice: Number,
  paymentStatus: "pending" | "paid" | "refunded",
  vehicleDetails: {
    make: String,
    model: String,
    year: Number,
    licensePlate: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

## Error Handling

The API returns consistent error responses:

```json
{
  "msg": "Error message description"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict (e.g., double booking)
- `500` - Internal Server Error

## Development

### Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run seed` - Run the seed script
- `npm test` - Run tests (not implemented yet)

### Project Structure
```text
backend/
|-- config/
|   |-- database.js          # Database connection
|-- controllers/
|   |-- authController.js    # Authentication logic
|   |-- serviceController.js # Service management
|   `-- bookingController.js # Booking management
|-- middleware/
|   `-- auth.js              # Authentication middleware
|-- models/
|   |-- User.js              # User model
|   |-- Service.js           # Service model
|   `-- Booking.js           # Booking model
|-- routes/
|   |-- auth.js              # Auth routes
|   |-- services.js          # Service routes
|   `-- bookings.js          # Booking routes
|-- scripts/
|   `-- seed.js              # Seed users and dashboard data
|-- .env                     # Environment variables
|-- app.js                   # Main server file
|-- package.json
`-- README.md
```

## Future Enhancements

- Email notifications
- Payment integration
- File upload for images
- Real-time notifications
- Advanced search and filtering
- Analytics dashboard
- Mobile app API
- Multi-language support

## License

This project is licensed under the ISC License.
