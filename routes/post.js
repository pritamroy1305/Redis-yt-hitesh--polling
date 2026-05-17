import express from 'express';
import redis from '../redis/client.js';

const router = express.Router();

// POST /post/:id/view - Increment view count
router.post('/:id/view', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        error: 'Post ID is required'
      });
    }

    const newViews = await redis.zincrby('post:views', 1, id);

    res.json({
      success: true,
      postId: id,
      views: parseInt(newViews)
    });
  } catch (error) {
    console.error('Error in POST /post/:id/view:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
