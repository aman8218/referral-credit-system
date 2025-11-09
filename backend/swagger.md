# Swagger UI Documentation Guide

## 📚 What is Swagger UI?

Swagger UI is an interactive API documentation tool that allows you to:
- View all API endpoints
- See request/response schemas
- Test APIs directly from the browser
- Share API documentation with your team

## 🚀 Installation

### Step 1: Install Dependencies

```bash
cd backend
npm install swagger-jsdoc swagger-ui-express
npm install --save-dev @types/swagger-jsdoc @types/swagger-ui-express
```

### Step 2: Create Swagger Config

Create `src/config/swagger.ts` with the configuration from the artifact.

### Step 3: Update Server

The server.ts file has been updated to include Swagger UI endpoints.

### Step 4: Restart Server

```bash
npm run dev
```

## 🌐 Accessing Swagger UI

Once the server is running, open your browser and navigate to:

**Swagger UI Interface:**
```
http://localhost:5000/api-docs
```

**Swagger JSON (OpenAPI spec):**
```
http://localhost:5000/api-docs.json
```

## 📖 Using Swagger UI

### 1. View All Endpoints

The Swagger UI displays all available endpoints grouped by tags:
- **Authentication** - Register and login
- **Dashboard** - User dashboard and profile
- **Purchases** - Purchase management
- **Health** - Health check

### 2. Test Public Endpoints (No Auth Required)

#### Example: Register a User

1. Click on **POST /api/auth/register**
2. Click **"Try it out"**
3. Edit the request body:
```json
{
  "email": "test@example.com",
  "password": "password123",
  "name": "Test User"
}
```
4. Click **"Execute"**
5. See the response with status code and data
6. **Copy the token** from the response

#### Example: Login

1. Click on **POST /api/auth/login**
2. Click **"Try it out"**
3. Enter credentials:
```json
{
  "email": "test@example.com",
  "password": "password123"
}
```
4. Click **"Execute"**
5. Copy the token

### 3. Test Protected Endpoints (Auth Required)

#### Authorize First

1. Click the **"Authorize"** button (🔒 lock icon at the top)
2. In the popup, enter: `Bearer YOUR_TOKEN_HERE`
   - Example: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
3. Click **"Authorize"**
4. Click **"Close"**

Now all protected endpoints will include your token automatically!

#### Example: Get Dashboard

1. Click on **GET /api/dashboard**
2. Click **"Try it out"**
3. Click **"Execute"**
4. View your dashboard data with referral stats

#### Example: Make a Purchase

1. Click on **POST /api/purchase**
2. Click **"Try it out"**
3. Edit request body (optional):
```json
{
  "productName": "Digital Course",
  "amount": 100
}
```
4. Click **"Execute"**
5. See credits earned in response

### 4. View Schemas

Scroll down to the **"Schemas"** section to see:
- User schema
- Purchase schema
- Dashboard response
- All data models

## 🎯 Complete Test Flow in Swagger

### Scenario: Test Referral System

1. **Register Lina**
   ```
   POST /api/auth/register
   Body: { "email": "lina@test.com", "password": "pass123", "name": "Lina" }
   Save: token and referralCode (e.g., LINA5678)
   ```

2. **Register Ryan with Lina's Code**
   ```
   POST /api/auth/register
   Body: { 
     "email": "ryan@test.com", 
     "password": "pass123", 
     "name": "Ryan",
     "referralCode": "LINA5678"
   }
   Save: Ryan's token
   ```

3. **Authorize with Lina's Token**
   ```
   Click Authorize button
   Enter: Bearer LINA_TOKEN
   ```

4. **Check Lina's Dashboard**
   ```
   GET /api/dashboard
   Should show: 1 total referral, 0 converted
   ```

5. **Authorize with Ryan's Token**
   ```
   Click Authorize, enter Ryan's token
   ```

6. **Ryan Makes First Purchase**
   ```
   POST /api/purchase
   Body: { "productName": "Course", "amount": 100 }
   Response should show: creditsEarned: 2
   ```

7. **Check Lina's Dashboard Again**
   ```
   Authorize with Lina's token
   GET /api/dashboard
   Should show: 1 converted referral, 2 credits
   ```

8. **Check Ryan's Profile**
   ```
   Authorize with Ryan's token
   GET /api/profile
   Should show: 2 credits
   ```

## 🎨 Swagger UI Features

### Response Codes

Each endpoint shows all possible responses:
- **200/201** - Success
- **400** - Bad Request (validation error)
- **401** - Unauthorized (missing/invalid token)
- **403** - Forbidden
- **404** - Not Found
- **500** - Server Error

### Try It Out

Every endpoint has a "Try it out" button that:
- Enables editing of request parameters
- Shows example values
- Executes real API calls
- Displays responses with timing

### Download OpenAPI Spec

Click the link at the top to download the complete OpenAPI specification in JSON format.

### cURL Commands

After executing a request, you can see the equivalent cURL command for terminal usage.

## 📊 Example Screenshots Description

### Main Interface
- List of all endpoints organized by tags
- Green (GET), Blue (POST), etc. color coding
- Expandable sections for each endpoint

### Endpoint Details
- Summary and description
- Parameters (path, query, body)
- Request body schema with examples
- Response schemas for all status codes

### Try It Out Mode
- Editable request fields
- Execute button
- Response viewer with:
  - Status code
  - Response body
  - Response headers
  - Duration

## 🔧 Customization

### Change Swagger UI Theme

Edit `src/server.ts`:
```typescript
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'My Custom API Docs',
  customfavIcon: '/favicon.ico'
}));
```

### Add More Documentation

Add JSDoc comments to any route in `src/routes/index.ts`:
```typescript
/**
 * @swagger
 * /api/your-endpoint:
 *   get:
 *     summary: Your endpoint description
 *     tags: [YourTag]
 *     responses:
 *       200:
 *         description: Success
 */
```

## 🚀 Production Deployment

### 1. Update Server URLs

Edit `src/config/swagger.ts`:
```typescript
servers: [
  {
    url: 'http://localhost:5000',
    description: 'Development server'
  },
  {
    url: 'https://your-api.herokuapp.com',
    description: 'Production server'
  }
]
```

### 2. Secure Swagger in Production (Optional)

Add basic auth to Swagger endpoint:
```typescript
import basicAuth from 'express-basic-auth';

app.use('/api-docs', basicAuth({
  users: { 'admin': 'password' },
  challenge: true
}), swaggerUi.serve, swaggerUi.setup(swaggerSpec));
```

### 3. Disable in Production (Alternative)

```typescript
if (process.env.NODE_ENV !== 'production') {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}
```

## 📝 Benefits

✅ **Interactive Documentation** - Test APIs without writing code  
✅ **Auto-Generated** - Updates automatically from JSDoc comments  
✅ **Share with Team** - Send one URL for complete API docs  
✅ **Standard Format** - OpenAPI 3.0 specification  
✅ **No Extra Tools** - Built into your backend  
✅ **Client Generation** - Generate API clients from spec  

## 🔗 Useful Links

- **OpenAPI Specification**: https://swagger.io/specification/
- **Swagger UI**: https://swagger.io/tools/swagger-ui/
- **JSDoc Comments**: https://github.com/Surnet/swagger-jsdoc

## 🎉 Next Steps

1. ✅ Install dependencies
2. ✅ Start server: `npm run dev`
3. ✅ Open: http://localhost:5000/api-docs
4. ✅ Test all endpoints
5. ✅ Share with your team!

---

**Your API is now fully documented and interactive! 🚀**