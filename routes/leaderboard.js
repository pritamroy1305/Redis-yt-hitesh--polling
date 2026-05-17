import express from 'express';
import redis from '../redis/client.js';

const router = express.Router();

// POST /leaderboard/score - Add points to user's score
router.post('/score', async (req, res) => {
  try {
    const { userId, points } = req.body;

    if (!userId || points === undefined) {
      return res.status(400).json({
        error: 'Missing required fields: userId, points'
      });
    }

    if (typeof points !== 'number' || points < 0) {
      return res.status(400).json({
        error: 'Points must be a non-negative number'
      });
    }

    // Use WATCH + MULTI/EXEC for transactional update
    await redis.watch(`leaderboard`);

    // Start transaction
    const pipeline = redis.multi();
    pipeline.zincrby('leaderboard', points, userId);
    const result = await pipeline.exec();

    if (result === null) {
      return res.status(409).json({
        error: 'Transaction failed due to concurrent modification'
      });
    }

    const newScore = result[0];

    res.json({
      success: true,
      userId,
      points,
      newScore: parseFloat(newScore)
    });
  } catch (error) {
    console.error('Error in POST /leaderboard/score:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /leaderboard - Get top 10 users
router.get('/', async (req, res) => {
  try {
    const results = await redis.zrevrange('leaderboard', 0, 9, 'WITHSCORES');

    const leaderboard = [];
    for (let i = 0; i < results.length; i += 2) {
      leaderboard.push({
        rank: leaderboard.length + 1,
        userId: results[i],
        score: parseFloat(results[i + 1])
      });
    }

    res.json({
      success: true,
      count: leaderboard.length,
      leaderboard
    });
  } catch (error) {
    console.error('Error in GET /leaderboard:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /leaderboard/:userId/rank - Get user's rank
router.get('/:userId/rank', async (req, res) => {
  try {
    const { userId } = req.params;

    const rank = await redis.zrevrank('leaderboard', userId);

    if (rank === null) {
      return res.status(404).json({
        error: 'User not found in leaderboard'
      });
    }

    const score = await redis.zscore('leaderboard', userId);

    res.json({
      success: true,
      userId,
      rank: rank + 1, // Convert to 1-indexed
      score: parseFloat(score)
    });
  } catch (error) {
    console.error('Error in GET /leaderboard/:userId/rank:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
