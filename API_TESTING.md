# 🧪 API Testing Guide - Live Poll System

## Prerequisites
- Server running: `npm start`
- Redis running: `redis-cli ping`
- cURL or Postman installed

---

## Test 1: Create a Poll

### Using cURL
```bash
curl -X POST http://localhost:3000/poll/create \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is your favorite programming language?",
    "options": ["JavaScript", "Python", "Java", "Go", "Rust"]
  }'
```

### Expected Response
```json
{
  "success": true,
  "poll": {
    "id": "poll:1715884800000:a1b2c3d4e",
    "question": "What is your favorite programming language?",
    "options": ["JavaScript", "Python", "Java", "Go", "Rust"],
    "createdAt": "2026-05-16T10:00:00.000Z"
  }
}
```

### Using Postman
1. Method: `POST`
2. URL: `http://localhost:3000/poll/create`
3. Headers:
   - `Content-Type: application/json`
4. Body (raw JSON):
```json
{
  "question": "What is your favorite programming language?",
  "options": ["JavaScript", "Python", "Java", "Go", "Rust"]
}
```

**Note**: Save the `poll.id` from response for next tests!

---

## Test 2: Get All Polls

### Using cURL
```bash
curl http://localhost:3000/poll/list
```

### Expected Response
```json
{
  "success": true,
  "count": 1,
  "polls": [
    {
      "id": "poll:1715884800000:a1b2c3d4e",
      "question": "What is your favorite programming language?",
      "options": ["JavaScript", "Python", "Java", "Go", "Rust"],
      "votes": {
        "JavaScript": 0,
        "Python": 0,
        "Java": 0,
        "Go": 0,
        "Rust": 0
      }
    }
  ]
}
```

---

## Test 3: Vote on a Poll

### Using cURL
Replace `POLL_ID` with actual ID from Test 1:
```bash
curl -X POST http://localhost:3000/poll/POLL_ID/vote \
  -H "Content-Type: application/json" \
  -d '{"option": "JavaScript"}'
```

### Example with Real ID
```bash
curl -X POST http://localhost:3000/poll/poll:1715884800000:a1b2c3d4e/vote \
  -H "Content-Type: application/json" \
  -d '{"option": "JavaScript"}'
```

### Expected Response
```json
{
  "success": true,
  "pollId": "poll:1715884800000:a1b2c3d4e",
  "option": "JavaScript",
  "votes": 1
}
```

### Test Multiple Votes
```bash
# Vote for Python
curl -X POST http://localhost:3000/poll/POLL_ID/vote \
  -H "Content-Type: application/json" \
  -d '{"option": "Python"}'

# Vote for JavaScript again
curl -X POST http://localhost:3000/poll/POLL_ID/vote \
  -H "Content-Type: application/json" \
  -d '{"option": "JavaScript"}'

# Vote for Go
curl -X POST http://localhost:3000/poll/POLL_ID/vote \
  -H "Content-Type: application/json" \
  -d '{"option": "Go"}'
```

---

## Test 4: Get Poll Results

### Using cURL
```bash
curl http://localhost:3000/poll/results
```

### Expected Response
```json
{
  "success": true,
  "count": 1,
  "results": [
    {
      "id": "poll:1715884800000:a1b2c3d4e",
      "question": "What is your favorite programming language?",
      "options": ["JavaScript", "Python", "Java", "Go", "Rust"],
      "votes": {
        "JavaScript": 2,
        "Python": 1,
        "Java": 0,
        "Go": 1,
        "Rust": 0
      }
    }
  ]
}
```

---

## Test 5: Get Specific Poll

### Using cURL
Replace `POLL_ID`:
```bash
curl http://localhost:3000/poll/POLL_ID
```

### Expected Response
```json
{
  "success": true,
  "poll": {
    "id": "poll:1715884800000:a1b2c3d4e",
    "question": "What is your favorite programming language?",
    "options": ["JavaScript", "Python", "Java", "Go", "Rust"],
    "votes": {
      "JavaScript": 2,
      "Python": 1,
      "Java": 0,
      "Go": 1,
      "Rust": 0
    }
  }
}
```

---

## Test 6: Delete a Poll

### Using cURL
```bash
curl -X DELETE http://localhost:3000/poll/POLL_ID
```

### Expected Response
```json
{
  "success": true,
  "message": "Poll deleted successfully"
}
```

---

## 🧪 Complete Test Sequence

Run these commands in order:

```bash
# 1. Create a poll and save the ID
POLL_ID=$(curl -s -X POST http://localhost:3000/poll/create \
  -H "Content-Type: application/json" \
  -d '{
    "question": "Best Framework?",
    "options": ["Express", "Next.js", "Django", "Spring"]
  }' | grep -o '"id":"[^"]*' | cut -d'"' -f4)

echo "Poll ID: $POLL_ID"

# 2. List all polls
echo "Listing all polls..."
curl -s http://localhost:3000/poll/list | json_pp

# 3. Vote multiple times
echo "Voting..."
curl -s -X POST http://localhost:3000/poll/$POLL_ID/vote \
  -H "Content-Type: application/json" \
  -d '{"option": "Express"}' | json_pp

# 4. Get results
echo "Getting results..."
curl -s http://localhost:3000/poll/results | json_pp

# 5. Delete poll
echo "Deleting poll..."
curl -s -X DELETE http://localhost:3000/poll/$POLL_ID | json_pp
```

---

## ❌ Error Testing

### Invalid Poll ID
```bash
curl http://localhost:3000/poll/invalid-id
```
**Response**: `404 - Poll not found`

### Invalid Option
```bash
curl -X POST http://localhost:3000/poll/POLL_ID/vote \
  -H "Content-Type: application/json" \
  -d '{"option": "Invalid Option"}'
```
**Response**: `400 - Invalid option`

### Missing Option
```bash
curl -X POST http://localhost:3000/poll/POLL_ID/vote \
  -H "Content-Type: application/json" \
  -d '{}'
```
**Response**: `400 - Missing required field: option`

### Missing Fields on Create
```bash
curl -X POST http://localhost:3000/poll/create \
  -H "Content-Type: application/json" \
  -d '{"question": "Only question"}'
```
**Response**: `400 - Missing required fields`

---

## 🎯 Frontend Testing

### Create Poll
1. Go to `http://localhost:3000`
2. Fill in the form:
   - Question: "Which database is best?"
   - Options: "PostgreSQL", "MongoDB", "Redis", "MySQL"
3. Click "Create Poll"
4. Should see poll appear in "Active Polls" section

### Vote
1. Click any option button in a poll
2. Should see "Vote recorded!" notification
3. Vote count should increment
4. Results should update below

### Auto-Refresh
1. Open poll in 2 browser tabs
2. Vote in tab 1
3. Tab 2 results should auto-update within 2 seconds

---

## 📊 Test Report Template

```
Test Date: ________________
Tested By: ________________
Environment: Local / Production

✓ Test 1: Create Poll          - PASS / FAIL
✓ Test 2: List Polls           - PASS / FAIL
✓ Test 3: Vote on Poll         - PASS / FAIL
✓ Test 4: Get Results          - PASS / FAIL
✓ Test 5: Get Specific Poll    - PASS / FAIL
✓ Test 6: Delete Poll          - PASS / FAIL

Frontend Testing:
✓ Create Poll Form             - WORKS / BROKEN
✓ Vote Functionality           - WORKS / BROKEN
✓ Results Display              - WORKS / BROKEN
✓ Auto-Refresh                 - WORKS / BROKEN
✓ Responsive Design            - WORKS / BROKEN

Notes:
_________________________________
_________________________________
```

---

## 🔍 Debugging Commands

### Check Redis Connection
```bash
redis-cli ping
# Should return: PONG
```

### View Redis Keys
```bash
redis-cli keys "poll*"
# Shows all poll-related keys
```

### Check Poll Data in Redis
```bash
redis-cli hgetall poll:1715884800000:a1b2c3d4e
# Shows all poll data
```

### Check Vote Counts
```bash
redis-cli hgetall poll:1715884800000:a1b2c3d4e:votes
# Shows vote counts for each option
```

### Check Active Polls List
```bash
redis-cli lrange polls:active 0 -1
# Shows all active poll IDs
```

---

## 🚀 Performance Testing

### Load Test (many votes)
```bash
#!/bin/bash
POLL_ID="your-poll-id"
for i in {1..100}; do
  curl -s -X POST http://localhost:3000/poll/$POLL_ID/vote \
    -H "Content-Type: application/json" \
    -d '{"option": "JavaScript"}' &
done
wait
echo "100 votes sent!"
```

### Concurrent Polls
```bash
#!/bin/bash
for i in {1..10}; do
  curl -s -X POST http://localhost:3000/poll/create \
    -H "Content-Type: application/json" \
    -d "{
      \"question\": \"Poll $i\",
      \"options\": [\"A\", \"B\", \"C\"]
    }" &
done
wait
echo "10 polls created!"
```

---

## ✅ Validation Checklist

- [ ] All 6 endpoints working
- [ ] Error responses correct
- [ ] Frontend loads at localhost:3000
- [ ] Can create polls from UI
- [ ] Can vote from UI
- [ ] Results auto-refresh
- [ ] Redis integration working
- [ ] CORS headers present
- [ ] Input validation working
- [ ] Performance acceptable

---

**Happy Testing! 🧪**
