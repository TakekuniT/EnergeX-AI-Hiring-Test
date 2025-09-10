import { Router, Request, Response } from 'express';
import { redisService } from '../services/redisService';
import { mysqlService } from '../services/mysqlService';
import { CacheResponse, Post } from '../types';

const router = Router();
const CACHE_PREFIX = process.env.CACHE_PREFIX || 'energex_cache';
const CACHE_TTL = parseInt(process.env.CACHE_TTL || '300'); // 5 minutes

/**
 * GET /cache/posts
 * Fetch all posts from cache, fallback to database
 */
router.get('/posts', async (req: Request, res: Response) => {
  try {
    const cacheKey = `${CACHE_PREFIX}:posts:all`;
    
    // Try to get from cache first
    const cachedData = await redisService.get(cacheKey);
    
    if (cachedData) {
      const posts: Post[] = JSON.parse(cachedData);
      return res.json({
        success: true,
        data: { posts },
        fromCache: true,
        message: 'Posts retrieved from cache'
      } as CacheResponse<{ posts: Post[] }>);
    }

    // If not in cache, fetch from database
    const posts = await mysqlService.getAllPosts();
    
    // Store in cache for future requests
    await redisService.set(cacheKey, JSON.stringify(posts), CACHE_TTL);
    
    res.json({
      success: true,
      data: { posts },
      fromCache: false,
      message: 'Posts retrieved from database and cached'
    } as CacheResponse<{ posts: Post[] }>);

  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch posts',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as CacheResponse<null>);
  }
});

/**
 * GET /cache/posts/:id
 * Fetch single post from cache, fallback to database
 */
router.get('/posts/:id', async (req: Request, res: Response) => {
  try {
    const postId = parseInt(req.params.id);
    
    if (isNaN(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID'
      } as CacheResponse<null>);
    }

    const cacheKey = `${CACHE_PREFIX}:posts:${postId}`;
    
    // Try to get from cache first
    const cachedData = await redisService.get(cacheKey);
    
    if (cachedData) {
      const post: Post = JSON.parse(cachedData);
      return res.json({
        success: true,
        data: { post },
        fromCache: true,
        message: 'Post retrieved from cache'
      } as CacheResponse<{ post: Post }>);
    }

    // If not in cache, fetch from database
    const post = await mysqlService.getPostById(postId);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      } as CacheResponse<null>);
    }
    
    // Store in cache for future requests
    await redisService.set(cacheKey, JSON.stringify(post), CACHE_TTL);
    
    res.json({
      success: true,
      data: { post },
      fromCache: false,
      message: 'Post retrieved from database and cached'
    } as CacheResponse<{ post: Post }>);

  } catch (error) {
    console.error('Error fetching post:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch post',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as CacheResponse<null>);
  }
});

/**
 * DELETE /cache/posts
 * Clear all posts cache
 */
router.delete('/posts', async (req: Request, res: Response) => {
  try {
    const pattern = `${CACHE_PREFIX}:posts:*`;
    const keys = await redisService.keys(pattern);
    
    if (keys.length > 0) {
      for (const key of keys) {
        await redisService.del(key);
      }
    }
    
    res.json({
      success: true,
      message: `Cleared ${keys.length} cached posts`
    } as CacheResponse<null>);

  } catch (error) {
    console.error('Error clearing posts cache:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear posts cache',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as CacheResponse<null>);
  }
});

/**
 * DELETE /cache/posts/:id
 * Clear specific post cache
 */
router.delete('/posts/:id', async (req: Request, res: Response) => {
  try {
    const postId = parseInt(req.params.id);
    
    if (isNaN(postId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid post ID'
      } as CacheResponse<null>);
    }

    const cacheKey = `${CACHE_PREFIX}:posts:${postId}`;
    const deleted = await redisService.del(cacheKey);
    
    res.json({
      success: true,
      message: deleted ? 'Post cache cleared' : 'Post cache not found'
    } as CacheResponse<null>);

  } catch (error) {
    console.error('Error clearing post cache:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear post cache',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as CacheResponse<null>);
  }
});

/**
 * GET /cache/stats
 * Get cache statistics
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const pattern = `${CACHE_PREFIX}:*`;
    const keys = await redisService.keys(pattern);
    
    const stats = {
      totalKeys: keys.length,
      postsKeys: keys.filter(key => key.includes(':posts:')).length,
      cachePrefix: CACHE_PREFIX,
      ttl: CACHE_TTL,
      redisConnected: redisService.isConnected(),
      mysqlConnected: mysqlService.isConnected()
    };
    
    res.json({
      success: true,
      data: { stats },
      message: 'Cache statistics retrieved'
    } as CacheResponse<{ stats: any }>);

  } catch (error) {
    console.error('Error fetching cache stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cache statistics',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as CacheResponse<null>);
  }
});

export { router as cacheController };
