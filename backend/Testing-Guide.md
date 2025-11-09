# API Testing Guide

This guide explains how to test all API endpoints for the Referral & Credit System.

## Prerequisites

1. **Backend server must be running**
   ```bash
   cd backend
   npm run dev
   ```
   
2. **MongoDB must be connected**

3. **Node.js 18+ installed** (for native fetch support)

## Running the Test Script

### Method 1: Using Node.js 18+ (Built-in Fetch)

```bash
# Navigate to backend directory
cd backend

# Run the test script
node test-api.js
```

### Method 2: Using Node.js < 18 (Install node-fetch)

```bash
# Install node-fetch
npm install node-fetch

# Then run the test
node test-api.js
```

## What the Test Script Covers

### 1. Health Check
- ✅ Server is running and responding

### 2. User Registration
- ✅ Register new user successfully
- ✅ Reject duplicate email
- ✅ Reject missing required fields
- ✅ Reject password less than 6 characters

### 3. User Login
- ✅ Login with valid credentials
- ✅ Reject invalid credentials
- ✅ Reject non-existent user

### 4. Protected Routes
- ✅ Reject access without token
- ✅ Reject invalid token
- ✅ Allow access with valid token

### 5. Dashboard
- ✅ Get dashboard data with stats
- ✅ Display referral information

### 6. Referral System (Core Business Logic)
- ✅ Create referrer (Lina)
- ✅ Register referred user (Ryan) with referral code
- ✅ Track pending referral
- ✅ First purchase awards 2 credits to both users
- ✅ Referral status changes to "converted"
- ✅ Second purchase does NOT award additional credits
- ✅ Credits remain at 2 for both users

### 7. Purchase Validation
- ✅ Reject negative purchase amount
- ✅ Accept valid purchase

### 8. Purchase History
- ✅ Get user's purchase history

### 9. Multiple Referrals
- ✅ One referrer with multiple referred users
- ✅ Track total referrals (3)
- ✅ Track converted referrals (2)
- ✅ Calculate total credits (4 = 2 conversions × 2 credits)

### 10. Edge Cases
- ✅ Invalid referral code handling

## Expected Output

When all tests pass, you'll see:

```
╔═══════════════════════════════════════════════════════════╗
║  Referral & Credit System - API Test Suite               ║
║  Testing all endpoints and business logic                 ║
╚═══════════════════════════════════════════════════════════╝

=== Testing Health Check ===
✓ Health Check
  Status: OK

=== Testing User Registration ===
✓ Register new user
  Token received, Referral Code: TEST1234
✓ Reject duplicate email
  Email already registered
✓ Reject missing required fields
  All fields are required
✓ Reject short password
  Password must be at least 6 characters

... (more tests)

============================================================
TEST SUMMARY
============================================================
Passed: 28
Failed: 0
Total: 28
Pass Rate: 100.00%

✓ ALL TESTS PASSED! 🎉
```

## Manual Testing with cURL

If you prefer manual testing:

### 1. Health Check
```bash
curl http://localhost:5000/health
```

### 2. Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "lina@example.com",
    "password": "password123",
    "name": "Lina"
  }'
```

### 3. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "lina@example.com",
    "password": "password123"
  }'
```

### 4. Get Dashboard (replace TOKEN)
```bash
curl -X GET http://localhost:5000/api/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 5. Make Purchase
```bash
curl -X POST http://localhost:5000/api/purchase \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "productName": "Digital Course",
    "amount": 100
  }'
```

## Testing with Postman

1. **Import Collection**: Create a new collection in Postman
2. **Set Base URL**: `http://localhost:5000`
3. **Add Requests**: Copy endpoints from the test script
4. **Use Variables**: Store tokens in Postman variables

### Postman Environment Variables
```json
{
  "base_url": "http://localhost:5000",
  "token": "paste_token_here"
}
```

## Complete Test Scenario

### Scenario: Lina refers Ryan, Ryan makes purchase

```bash
# Step 1: Register Lina
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"lina@test.com","password":"password123","name":"Lina"}'

# Response: Save referralCode (e.g., LINA5678) and token

# Step 2: Register Ryan with Lina's code
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"ryan@test.com","password":"password123","name":"Ryan","referralCode":"LINA5678"}'

# Response: Save Ryan's token

# Step 3: Check Lina's dashboard (should show 1 pending referral)
curl -X GET http://localhost:5000/api/dashboard \
  -H "Authorization: Bearer LINA_TOKEN"

# Step 4: Ryan makes first purchase
curl -X POST http://localhost:5000/api/purchase \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer RYAN_TOKEN" \
  -d '{"productName":"Course","amount":100}'

# Step 5: Check Lina's dashboard again (should show 1 converted, 2 credits)
curl -X GET http://localhost:5000/api/dashboard \
  -H "Authorization: Bearer LINA_TOKEN"

# Step 6: Check Ryan's profile (should show 2 credits)
curl -X GET http://localhost:5000/api/profile \
  -H "Authorization: Bearer RYAN_TOKEN"

# Step 7: Ryan makes second purchase (should NOT earn more credits)
curl -X POST http://localhost:5000/api/purchase \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer RYAN_TOKEN" \
  -d '{"productName":"Another Course","amount":50}'

# Step 8: Verify both still have 2 credits
```

## Troubleshooting

### Issue: "Connection Refused"
**Solution**: Make sure backend server is running on port 5000

### Issue: "MongoDB Connection Error"
**Solution**: Start MongoDB service
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

### Issue: "fetch is not defined"
**Solution**: Use Node.js 18+ or install node-fetch
```bash
npm install node-fetch
```

### Issue: Tests fail randomly
**Solution**: Clear database between test runs
```bash
# Connect to MongoDB
mongosh

# Drop the database
use referral-system
db.dropDatabase()
```

## Continuous Testing

For automated testing during development:

```bash
# Watch for changes and re-run tests
npm install -g nodemon
nodemon test-api.js
```

## Next Steps

After all tests pass:
1. ✅ Backend is fully functional
2. 🎨 Proceed to Frontend development
3. 📦 Deploy both backend and frontend
4. 🧪 Add integration tests with frontend

---

**Happy Testing! 🚀**