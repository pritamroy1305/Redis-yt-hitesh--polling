# Redis Live Leaderboard API

A Node.js + Express REST API with Redis for managing a live leaderboard system.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** Redis (ioredis client)
- **Language:** JavaScript (ES modules)

## Redis Operations Used

- **ZINCRBY** — Atomic score increments for posts and user rankings
- **ZREVRANGE** — Fetch top 10 users by score
- **ZREVRANK** — Get user's rank in leaderboard
- **WATCH + MULTI/EXEC** — Transactional score updates with optimistic locking

## Setup

### Prerequisites

- Node.js (v14+)
- Redis running locally or accessible via `REDIS_URL`

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file:

```env
REDIS_URL=redis://localhost:6379
PORT=3000
```

### Start the Server

```bash
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### 1. Post View Counter

**Increment post view count**

```bash
curl -X POST http://localhost:3000/post/post123/view
```

**Response:**
```json
{
  "success": true,
  "postId": "post123",
  "views": 1
}
```

---

### 2. Add Points to User

**Add points to a user's leaderboard score**

```bash
curl -X POST http://localhost:3000/leaderboard/score \
  -H "Content-Type: application/json" \
  -d '{"userId": "user1", "points": 100}'
```

**Response:**
```json
{
  "success": true,
  "userId": "user1",
  "points": 100,
  "newScore": 100
}
```

---

### 3. Get Top 10 Leaderboard

**Fetch the top 10 users by score**

```bash
curl http://localhost:3000/leaderboard
```

**Response:**
```json
{
  "success": true,
  "count": 3,
  "leaderboard": [
    {
      "rank": 1,
      "userId": "user1",
      "score": 250
    },
    {
      "rank": 2,
      "userId": "user2",
      "score": 150
    },
    {
      "rank": 3,
      "userId": "user3",
      "score": 100
    }
  ]
}
```

---

### 4. Get User Rank

**Fetch a specific user's rank and score**

```bash
curl http://localhost:3000/leaderboard/user1/rank
```

**Response:**
```json
{
  "success": true,
  "userId": "user1",
  "rank": 1,
  "score": 250
}
```

---

## Testing Script

Run multiple requests to test the leaderboard:

```bash
# Add some scores
curl -X POST http://localhost:3000/leaderboard/score -H "Content-Type: application/json" -d '{"userId": "alice", "points": 150}'
curl -X POST http://localhost:3000/leaderboard/score -H "Content-Type: application/json" -d '{"userId": "bob", "points": 200}'
curl -X POST http://localhost:3000/leaderboard/score -H "Content-Type: application/json" -d '{"userId": "charlie", "points": 100}'

# Get leaderboard
curl http://localhost:3000/leaderboard

# Get specific user rank
curl http://localhost:3000/leaderboard/alice/rank

# Increment post views
curl -X POST http://localhost:3000/post/article1/view
curl -X POST http://localhost:3000/post/article1/view
```

## Features

✅ **ZINCRBY** — Atomic increments for concurrent score updates  
✅ **ZREVRANGE** — Fast ranked retrieval of top users  
✅ **ZREVRANK** — O(1) rank lookups  
✅ **WATCH + MULTI/EXEC** — Transactional consistency under concurrent writes  
✅ **Error Handling** — Comprehensive error responses  
✅ **JSON API** — RESTful endpoints with JSON responses  

## Project Structure

```
redis-leaderboard-api/
├── index.js              # Express app entry point
├── package.json          # Dependencies
├── .env                  # Environment variables
├── redis/
│   └── client.js         # Redis connection setup
├── routes/
│   ├── leaderboard.js    # Leaderboard endpoints
│   └── post.js           # Post view endpoint
└── README.md             # This file
```

## Error Handling

All endpoints return JSON error responses:

```json
{
  "error": "Error message"
}
```

Common error codes:
- `400` — Bad request (missing or invalid parameters)
- `404` — User not found
- `409` — Transaction conflict (concurrent modification)
- `500` — Server error
