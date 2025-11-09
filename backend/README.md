# Referral & Credit System - Backend

A robust Node.js + Express + TypeScript backend for managing user referrals, credits, and purchases.

## 🧩 Swagger Integration Flow

```mermaid
graph TB
    subgraph "Client Browser"
        UI[Swagger UI Interface]
    end
    
    subgraph "Express Server"
        Server[server.ts]
        SwaggerConfig[swagger.ts Config]
        Routes[routes/index.ts]
        
        Server -->|Serves| SwaggerUI[swagger-ui-express]
        Server -->|Uses| SwaggerConfig
        SwaggerConfig -->|Scans JSDoc| Routes
    end
    
    subgraph "API Endpoints"
        Auth[Authentication<br/>POST /register<br/>POST /login]
        Dash[Dashboard<br/>GET /dashboard<br/>GET /profile]
        Purch[Purchases<br/>POST /purchase<br/>GET /purchases]
    end
    
    UI -->|HTTP Requests| Server
    Server -->|Routes to| Auth
    Server -->|Routes to| Dash
    Server -->|Routes to| Purch
    
    Routes -->|Documents| Auth
    Routes -->|Documents| Dash
    Routes -->|Documents| Purch
    
    style UI fill:#4CAF50,color:#fff
    style SwaggerUI fill:#85C1E9,color:#000
    style SwaggerConfig fill:#F39C12,color:#fff
    style Auth fill:#E74C3C,color:#fff
    style Dash fill:#9B59B6,color:#fff
    style Purch fill:#3498DB,color:#fff


## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Business Logic](#business-logic)

## ✨ Features

- User authentication (register/login) with JWT
- Unique referral code generation per user
- Referral tracking system
- Credit reward system (2 credits for both referrer and referred on first purchase)
- Purchase processing with transaction safety
- Dashboard with referral statistics
- MongoDB with Mongoose ODM
- TypeScript for type safety
- Password hashing with bcrypt

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **CORS**: cors middleware

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.ts          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.ts    # Register & Login
│   │   ├── purchaseController.ts # Purchase processing
│   │   └── dashboardController.ts # Dashboard stats
│   ├── middleware/
│   │   └── auth.ts              # JWT authentication
│   ├── models/
│   │   ├── User.ts              # User schema
│   │   ├── Purchase.ts          # Purchase schema
│   │   └── Referral.ts          # Referral schema
│   ├── routes/
│   │   └── index.ts             # API routes
│   ├── utils/
│   │   └── helpers.ts           # Utility functions
│   └── server.ts                # App entry point
├── .env.example
├── .gitignore
├── nodemon.json
├── package.json
└── tsconfig.json
```

## 🚀 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Steps

1. **Navigate to backend directory**
```bash
cd backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```
Edit `.env` with your configuration (see below)

4. **Start MongoDB**
- **Local**: `mongod`
- **Atlas**: Use connection string in `.env`

5. **Run development server**
```bash
npm run dev
```

6. **Build for production**
```bash
npm run build
npm start
```

## 🔐 Environment Variables

Create a `.env` file in the backend directory:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/referral-system
# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/referral-system

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Frontend (for CORS)
FRONTEND_URL=http://localhost:3000
```

## 📡 API Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "referralCode": "LINA1234" // Optional
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "John Doe",
    "referralCode": "JOHN5678",
    "credits": 0
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Protected Routes (Require JWT Token)

All protected routes need `Authorization: Bearer <token>` header.

#### Get Dashboard
```http
GET /api/dashboard
Authorization: Bearer <token>
```

**Response:**
```json
{
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "user@example.com",
    "referralCode": "JOHN5678",
    "credits": 8,
    "hasPurchased": true
  },
  "stats": {
    "totalReferrals": 10,
    "convertedReferrals": 4,
    "totalCreditsEarned": 8
  },
  "referrals": [
    {
      "id": "referral_id",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "status": "converted",
      "creditsAwarded": true,
      "createdAt": "2025-01-15T10:30:00Z",
      "convertedAt": "2025-01-16T14:20:00Z"
    }
  ],
  "referralLink": "http://localhost:3000/register?r=JOHN5678"
}
```

#### Get Profile
```http
GET /api/profile
Authorization: Bearer <token>
```

#### Make Purchase
```http
POST /api/purchase
Authorization: Bearer <token>
Content-Type: application/json

{
  "productName": "Premium Course", // Optional
  "amount": 100 // Optional
}
```

**Response:**
```json
{
  "message": "Purchase successful",
  "purchase": {
    "id": "purchase_id",
    "productName": "Premium Course",
    "amount": 100,
    "creditsEarned": 2,
    "referralCredited": true
  },
  "user": {
    "credits": 2,
    "hasPurchased": true
  }
}
```

#### Get Purchase History
```http
GET /api/purchases
Authorization: Bearer <token>
```

### Health Check
```http
GET /health
```

## 🗄 Database Schema

### User
```javascript
{
  email: String (unique, required),
  password: String (hashed, required),
  name: String (required),
  referralCode: String (unique, required),
  referredBy: String (optional),
  credits: Number (default: 0),
  hasPurchased: Boolean (default: false),
  createdAt: Date
}
```

### Referral
```javascript
{
  referrerId: ObjectId (ref: User),
  referredId: ObjectId (ref: User),
  status: String (enum: ['pending', 'converted']),
  creditsAwarded: Boolean (default: false),
  createdAt: Date,
  convertedAt: Date (optional)
}
```

### Purchase
```javascript
{
  userId: ObjectId (ref: User),
  productName: String,
  amount: Number,
  creditsEarned: Number,
  referralCredited: Boolean,
  createdAt: Date
}
```

## 💡 Business Logic

### Referral Flow

1. **User Registration**
   - New user registers with optional referral code
   - System generates unique referral code for new user
   - If referral code provided, creates pending referral record

2. **First Purchase**
   - When referred user makes first purchase:
     - Both referrer and referred user get 2 credits each
     - Referral status changes from 'pending' to 'converted'
     - Credits awarded flag set to prevent duplicates
   - Uses MongoDB transactions for atomicity

3. **Subsequent Purchases**
   - No additional referral credits awarded
   - Only first purchase triggers credit rewards

### Security Features

- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens for authentication (7-day expiry)
- Protected routes require valid JWT
- Environment variables for secrets
- Input validation on all endpoints

### Data Integrity

- MongoDB transactions for purchase operations
- Unique indexes on email and referral codes
- Compound index on referrerId + referredId to prevent duplicates
- Validation middleware for required fields

## 🧪 Testing the API

You can test the API using:

1. **Postman**: Import the endpoints above
2. **cURL**: Use command-line requests
3. **Thunder Client** (VS Code extension)

### Example Flow

```bash
# 1. Register first user (Lina)
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"lina@example.com","password":"password123","name":"Lina"}'

# Response will include referralCode: "LINA1234"

# 2. Register second user (Ryan) with Lina's code
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"ryan@example.com","password":"password123","name":"Ryan","referralCode":"LINA1234"}'

# 3. Ryan makes first purchase
curl -X POST http://localhost:5000/api/purchase \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ryan_token>" \
  -d '{"productName":"Digital Course","amount":100}'

# Both Lina and Ryan now have 2 credits each!

# 4. Check Lina's dashboard
curl -X GET http://localhost:5000/api/dashboard \
  -H "Authorization: Bearer <lina_token>"
```

## 📝 Notes

- All timestamps are in UTC
- Referral codes are case-insensitive (stored uppercase)
- JWT tokens expire after 7 days
- MongoDB transactions ensure data consistency during purchases

## 🤝 Development

To contribute or extend:

1. Follow TypeScript best practices
2. Add proper error handling
3. Document new endpoints
4. Update this README
5. Use meaningful commit messages

---

**Backend Complete! Ready for Frontend Integration** ✅