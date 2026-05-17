import express from 'express';
import redis from '../redis/client.js';

const router = express.Router();

// POST /poll/create - Create a new poll
router.post('/create', async (req, res) => {
  try {
    const { question, options } = req.body;

    if (!question || !options || options.length < 2) {
      return res.status(400).json({
        error: 'Missing required fields: question, options (minimum 2)'
      });
    }

    // Generate unique poll ID
    const pollId = `poll:${Date.now()}:${Math.random().toString(36).substr(2, 9)}`;

    // Create poll structure
    const poll = {
      id: pollId,
      question,
      options,
      createdAt: new Date().toISOString()
    };

    // Store poll metadata
    await redis.hset(pollId, 'question', question);
    await redis.hset(pollId, 'createdAt', poll.createdAt);
    await redis.hset(pollId, 'options', JSON.stringify(options));

    // Initialize vote counts for each option
    const votesKey = `${pollId}:votes`;
    for (const option of options) {
      await redis.hset(votesKey, option, 0);
    }

    // Add poll to active polls list
    await redis.lpush('polls:active', pollId);

    res.json({
      success: true,
      poll
    });
  } catch (error) {
    console.error('Error in POST /poll/create:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /poll/:pollId/vote - Vote on a poll
router.post('/:pollId/vote', async (req, res) => {
  try {
    const { pollId } = req.params;
    const { option } = req.body;

    if (!option) {
      return res.status(400).json({
        error: 'Missing required field: option'
      });
    }

    // Check if poll exists
    const question = await redis.hget(pollId, 'question');
    if (!question) {
      return res.status(404).json({
        error: 'Poll not found'
      });
    }

    // Get poll options
    const optionsStr = await redis.hget(pollId, 'options');
    const options = JSON.parse(optionsStr);

    if (!options.includes(option)) {
      return res.status(400).json({
        error: 'Invalid option'
      });
    }

    // Increment vote count
    const votesKey = `${pollId}:votes`;
    const newVotes = await redis.hincrby(votesKey, option, 1);

    res.json({
      success: true,
      pollId,
      option,
      votes: parseInt(newVotes)
    });
  } catch (error) {
    console.error('Error in POST /poll/:pollId/vote:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /poll/list - Get all active polls
router.get('/list', async (req, res) => {
  try {
    // Get all active poll IDs
    const pollIds = await redis.lrange('polls:active', 0, -1);

    if (pollIds.length === 0) {
      return res.json({ success: true, polls: [] });
    }

    // Fetch poll details
    const polls = [];
    for (const pollId of pollIds) {
      const question = await redis.hget(pollId, 'question');
      const optionsStr = await redis.hget(pollId, 'options');

      if (question && optionsStr) {
        const options = JSON.parse(optionsStr);
        const votesKey = `${pollId}:votes`;
        const votesData = await redis.hgetall(votesKey);

        // Convert votes to object with proper types
        const votes = {};
        for (const option of options) {
          votes[option] = parseInt(votesData[option] || 0);
        }

        polls.push({
          id: pollId,
          question,
          options,
          votes
        });
      }
    }

    res.json({
      success: true,
      count: polls.length,
      polls
    });
  } catch (error) {
    console.error('Error in GET /poll/list:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /poll/results - Get results for all polls
router.get('/results', async (req, res) => {
  try {
    const pollIds = await redis.lrange('polls:active', 0, -1);

    if (pollIds.length === 0) {
      return res.json({ success: true, results: [] });
    }

    const results = [];
    for (const pollId of pollIds) {
      const question = await redis.hget(pollId, 'question');
      const optionsStr = await redis.hget(pollId, 'options');

      if (question && optionsStr) {
        const options = JSON.parse(optionsStr);
        const votesKey = `${pollId}:votes`;
        const votesData = await redis.hgetall(votesKey);

        const votes = {};
        for (const option of options) {
          votes[option] = parseInt(votesData[option] || 0);
        }

        results.push({
          id: pollId,
          question,
          options,
          votes
        });
      }
    }

    res.json({
      success: true,
      count: results.length,
      results
    });
  } catch (error) {
    console.error('Error in GET /poll/results:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /poll/:pollId - Get specific poll details
router.get('/:pollId', async (req, res) => {
  try {
    const { pollId } = req.params;

    const question = await redis.hget(pollId, 'question');
    if (!question) {
      return res.status(404).json({
        error: 'Poll not found'
      });
    }

    const optionsStr = await redis.hget(pollId, 'options');
    const options = JSON.parse(optionsStr);
    const votesKey = `${pollId}:votes`;
    const votesData = await redis.hgetall(votesKey);

    const votes = {};
    for (const option of options) {
      votes[option] = parseInt(votesData[option] || 0);
    }

    res.json({
      success: true,
      poll: {
        id: pollId,
        question,
        options,
        votes
      }
    });
  } catch (error) {
    console.error('Error in GET /poll/:pollId:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /poll/:pollId - Delete a poll
router.delete('/:pollId', async (req, res) => {
  try {
    const { pollId } = req.params;

    // Check if poll exists
    const question = await redis.hget(pollId, 'question');
    if (!question) {
      return res.status(404).json({
        error: 'Poll not found'
      });
    }

    // Remove from active polls list
    await redis.lrem('polls:active', 1, pollId);

    // Delete poll data
    await redis.del(pollId);
    await redis.del(`${pollId}:votes`);

    res.json({
      success: true,
      message: 'Poll deleted successfully'
    });
  } catch (error) {
    console.error('Error in DELETE /poll/:pollId:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
