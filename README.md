# Multi-Tenant Chat Server (Demo)

This is the backend for the Multi-Tenant Chat Router, handling authentication, message routing, and AI intent classification.

## Getting Started

### 1. Environment Setup

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

**Variables:**
*   `PORT`: Server port (default 3000)
*   `MONGODB_URI`: Connection string for MongoDB (default: `mongodb://localhost:27017/rateup`)
*   `JWT_SECRET`: Secret key for JWT signing (not strictly enforced in this demo but good practice)
*   `GEMINI_API_KEY`: **Required**. API Key for Google Gemini services (used for intent classification).

**How to get a Gemini API Key:**
1.  Visit [Google AI Studio](https://makersuite.google.com/).
2.  Create an API Key.
3.  Paste it into your `.env` file.

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Seeding

Populate the local MongoDB database with initial tenants and users:

```bash
npx ts-node src/seed.ts
```

### 4. Run Server

```bash
npm run dev
```

## API Endpoints

### Authentication
*   `POST /api/auth/login`
    *   Body: `{ "email": "...", "password": "...", "apiKey": "..." }`
    *   Returns: access token and user info.

### Webhooks
*   `POST /api/webhooks/incoming`
    *   Simulates an incoming customer message.
    *   Body:
        ```json
        {
          "apiKey": "tenant-1-key",
          "customerName": "John Doe",
          "customerContact": "+1234567890",
          "content": "I need help with billing"
        }
        ```

### Chat
*   `GET /api/conversations?tenantId=...&department=...`
    *   List conversations.
*   `GET /api/conversations/:id/messages`
    *   Get message history.
*   `POST /api/messages`
    *   Send a reply (as Agent).

## Testing

### PowerShell Commands

```powershell
# Simulate Customer Message
$body = @{ apiKey = "tenant-1-key"; customerName = "Test User"; customerContact = "123"; content = "Hello" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/webhooks/incoming" -Method Post -Body $body -ContentType "application/json"
```

### Seeding
Run `npx ts-node src/seed.ts` to reset/ensure default tenants:
*   **Tenant 1**: `TechCorp` (Key: `tenant-1-key`)
*   **Tenant 2**: `FashionStore` (Key: `tenant-2-key`)
