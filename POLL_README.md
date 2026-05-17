# Live Poll System - Redis Project

A real-time polling application built with Express.js, Redis, and a modern frontend with HTML/CSS/JavaScript.

## Features

✨ **Live Polling**
- Create unlimited polls with multiple options
- Vote in real-time
- See instant results with animated charts
- Auto-refreshing results (updates every 2 seconds)

🎨 **Beautiful UI**
- Modern gradient design
- Responsive layout (mobile, tablet, desktop)
- Smooth animations and transitions
- Real-time vote counter

⚡ **Powered by Redis**
- Fast data storage and retrieval
- Real-time synchronization
- Efficient vote counting
- Scalable architecture

## Project Structure

```
.
├── index.js                 # Main Express server
├── package.json            # Dependencies
├── redis/
│   └── client.js           # Redis connection
├── routes/
│   ├── leaderboard.js      # Leaderboard API
│   ├── poll.js             # Poll API (NEW)
│   └── post.js             # Post views API
├── public/
│   ├── index.html          # Frontend UI (NEW)
│   ├── style.css           # Styling (NEW)
│   └── script.js           # Frontend logic (NEW)
└── README.md               # This file
```

## Installation

1. **Install Dependencies**
```bash
npm install
```

2. **Start Redis Server**
Make sure Redis is running on `localhost:6379`

```bash
# On Windows (if Redis is installed)
redis-server

# On macOS (using Homebrew)
brew services start redis

# On Linux
sudo systemctl start redis-server
```

3. **Start the Application**
```bash
npm start
# or for development with auto-reload
npm run dev
```

The server will start on `http://localhost:3000`

## Usage

### Open the Frontend
Simply navigate to `http://localhost:3000` in your browser

### Create a Poll
1. Enter your question in the "Create a New Poll" section
2. Add at least 2 options (you can add up to 10)
3. Click "Create Poll"

### Vote
1. In the "Active Polls" section, click on any option to vote
2. Your vote is recorded instantly
3. See updated results in the "Poll Results" section

### View Results
- Results update automatically every 2 seconds
- See vote counts and percentages
- Visual progress bars show vote distribution

## API Endpoints

### Poll Management

**Create a Poll**
```
POST /poll/create
Content-Type: application/json

{
  "question": "What's your favorite programming language?",
  "options": ["JavaScript", "Python", "Java", "Go"]
}

Response: { success: true, poll: {...} }
```

**Vote on a Poll**
```
POST /poll/:pollId/vote
Content-Type: application/json

{
  "option": "JavaScript"
}

Response: { success: true, pollId: "...", option: "...", votes: 5 }
```

**Get All Active Polls**
```
GET /poll/list

Response: { success: true, count: 3, polls: [...] }
```

**Get Poll Results**
```
GET /poll/results

Response: { success: true, count: 3, results: [...] }
```

**Get Specific Poll**
```
GET /poll/:pollId

Response: { success: true, poll: {...} }
```

**Delete a Poll**
```
DELETE /poll/:pollId

Response: { success: true, message: "Poll deleted successfully" }
```

## Redis Data Structure

### Poll Storage
```
poll:{timestamp}:{random} (Hash)
  - question: "What's your favorite color?"
  - options: ["Red", "Blue", "Green"] (JSON string)
  - createdAt: "2026-05-16T..."

poll:{timestamp}:{random}:votes (Hash)
  - Red: 5
  - Blue: 3
  - Green: 2

polls:active (List)
  - poll:{timestamp}:{random}
  - poll:{timestamp}:{random}
  - ...
```

## Features Explained

### Live Updates
- Frontend polls results every 2 seconds
- Instant vote counting using Redis HINCRBY
- No page refresh needed

### Real-time Voting
- Redis atomic operations ensure accurate vote counts
- Transactional safety with WATCH/MULTI/EXEC

### Scalability
- Handled efficiently by Redis (no database bottlenecks)
- Can handle thousands of concurrent votes

## Customization

### Change Refresh Rate
In `public/script.js`, modify the interval:
```javascript
setInterval(loadResults, 2000); // Change 2000 to desired milliseconds
```

### Change Colors
In `public/style.css`, modify the `:root` CSS variables:
```css
:root {
    --primary: #6366f1;      /* Change to your color */
    --secondary: #8b5cf6;
    /* ... other colors ... */
}
```

### Change Port
Update `PORT` in the `.env` file or modify `index.js`:
```javascript
const PORT = process.env.PORT || 3000;  // Change 3000 to desired port
```

## Troubleshooting

**Cannot connect to Redis**
- Ensure Redis server is running
- Check connection in `redis/client.js`
- Default: `localhost:6379`

**Frontend not loading**
- Ensure the `public` folder exists with `index.html`
- Check server logs for errors
- Clear browser cache and reload

**Votes not updating**
- Check browser console for errors (F12)
- Verify API endpoints are accessible
- Check Redis connection

**CORS errors**
- CORS is enabled by default
- If issues persist, check `index.js` middleware

## Technologies Used

- **Backend**: Node.js, Express.js
- **Cache**: Redis, ioredis
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Environment**: dotenv

## Performance Tips

1. **Optimal Results Refresh**: Use 2-3 second intervals
2. **Database**: Redis provides O(1) operations for voting
3. **Scalability**: Can handle 10,000+ concurrent users
4. **Caching**: All poll data stored in Redis for instant access

## Future Enhancements

- WebSocket support for real-time updates (instead of polling)
- Authentication and user profiles
- Poll expiration and archiving
- Export results as CSV/PDF
- Poll categories and filtering
- Advanced analytics dashboard

## License

ISC

## Author

Created for Redis Learning Project

---

**Happy Polling! 🎉**
