import request from 'supertest';
import express from 'express';
import { cacheController } from '../src/controllers/cacheController';
import { redisService } from '../src/services/redisService';
import { mysqlService } from '../src/services/mysqlService';

// Mock the services
jest.mock('../src/services/redisService');
jest.mock('../src/services/mysqlService');

const app = express();
app.use(express.json());
app.use('/cache', cacheController);

const mockRedisService = redisService as jest.Mocked<typeof redisService>;
const mockMysqlService = mysqlService as jest.Mocked<typeof mysqlService>;

describe('Cache Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /cache/posts', () => {
    it('should return posts from cache when available', async () => {
      const mockPosts = [
        {
          id: 1,
          title: 'Test Post 1',
          content: 'Test content 1',
          user_id: 1,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          user: {
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            created_at: '2024-01-01T00:00:00Z',
            updated_at: '2024-01-01T00:00:00Z'
          }
        }
      ];

      mockRedisService.get.mockResolvedValue(JSON.stringify(mockPosts));

      const response = await request(app)
        .get('/cache/posts')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: { posts: mockPosts },
        fromCache: true,
        message: 'Posts retrieved from cache'
      });

      expect(mockRedisService.get).toHaveBeenCalledWith('test_cache:posts:all');
      expect(mockMysqlService.getAllPosts).not.toHaveBeenCalled();
    });

    it('should fetch from database and cache when not in cache', async () => {
      const mockPosts = [
        {
          id: 1,
          title: 'Test Post 1',
          content: 'Test content 1',
          user_id: 1,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          user: {
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            created_at: '2024-01-01T00:00:00Z',
            updated_at: '2024-01-01T00:00:00Z'
          }
        }
      ];

      mockRedisService.get.mockResolvedValue(null);
      mockMysqlService.getAllPosts.mockResolvedValue(mockPosts);
      mockRedisService.set.mockResolvedValue(true);

      const response = await request(app)
        .get('/cache/posts')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: { posts: mockPosts },
        fromCache: false,
        message: 'Posts retrieved from database and cached'
      });

      expect(mockRedisService.get).toHaveBeenCalledWith('test_cache:posts:all');
      expect(mockMysqlService.getAllPosts).toHaveBeenCalled();
      expect(mockRedisService.set).toHaveBeenCalledWith(
        'test_cache:posts:all',
        JSON.stringify(mockPosts),
        60
      );
    });

    it('should handle database errors', async () => {
      mockRedisService.get.mockResolvedValue(null);
      mockMysqlService.getAllPosts.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .get('/cache/posts')
        .expect(500);

      expect(response.body).toEqual({
        success: false,
        message: 'Failed to fetch posts',
        error: 'Database error'
      });
    });
  });

  describe('GET /cache/posts/:id', () => {
    it('should return post from cache when available', async () => {
      const mockPost = {
        id: 1,
        title: 'Test Post 1',
        content: 'Test content 1',
        user_id: 1,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        user: {
          id: 1,
          name: 'Test User',
          email: 'test@example.com',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z'
        }
      };

      mockRedisService.get.mockResolvedValue(JSON.stringify(mockPost));

      const response = await request(app)
        .get('/cache/posts/1')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: { post: mockPost },
        fromCache: true,
        message: 'Post retrieved from cache'
      });

      expect(mockRedisService.get).toHaveBeenCalledWith('test_cache:posts:1');
      expect(mockMysqlService.getPostById).not.toHaveBeenCalled();
    });

    it('should fetch from database and cache when not in cache', async () => {
      const mockPost = {
        id: 1,
        title: 'Test Post 1',
        content: 'Test content 1',
        user_id: 1,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        user: {
          id: 1,
          name: 'Test User',
          email: 'test@example.com',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z'
        }
      };

      mockRedisService.get.mockResolvedValue(null);
      mockMysqlService.getPostById.mockResolvedValue(mockPost);
      mockRedisService.set.mockResolvedValue(true);

      const response = await request(app)
        .get('/cache/posts/1')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: { post: mockPost },
        fromCache: false,
        message: 'Post retrieved from database and cached'
      });

      expect(mockRedisService.get).toHaveBeenCalledWith('test_cache:posts:1');
      expect(mockMysqlService.getPostById).toHaveBeenCalledWith(1);
      expect(mockRedisService.set).toHaveBeenCalledWith(
        'test_cache:posts:1',
        JSON.stringify(mockPost),
        60
      );
    });

    it('should return 404 when post not found', async () => {
      mockRedisService.get.mockResolvedValue(null);
      mockMysqlService.getPostById.mockResolvedValue(null);

      const response = await request(app)
        .get('/cache/posts/999')
        .expect(404);

      expect(response.body).toEqual({
        success: false,
        message: 'Post not found'
      });
    });

    it('should return 400 for invalid post ID', async () => {
      const response = await request(app)
        .get('/cache/posts/invalid')
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        message: 'Invalid post ID'
      });
    });
  });

  describe('DELETE /cache/posts', () => {
    it('should clear all posts cache', async () => {
      mockRedisService.keys.mockResolvedValue([
        'test_cache:posts:1',
        'test_cache:posts:2',
        'test_cache:posts:all'
      ]);
      mockRedisService.del.mockResolvedValue(true);

      const response = await request(app)
        .delete('/cache/posts')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        message: 'Cleared 3 cached posts'
      });

      expect(mockRedisService.keys).toHaveBeenCalledWith('test_cache:posts:*');
      expect(mockRedisService.del).toHaveBeenCalledTimes(3);
    });
  });

  describe('GET /cache/stats', () => {
    it('should return cache statistics', async () => {
      mockRedisService.keys.mockResolvedValue([
        'test_cache:posts:1',
        'test_cache:posts:2',
        'test_cache:posts:all',
        'test_cache:other:data'
      ]);
      mockRedisService.isConnected.mockReturnValue(true);
      mockMysqlService.isConnected.mockReturnValue(true);

      const response = await request(app)
        .get('/cache/stats')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: {
          stats: {
            totalKeys: 4,
            postsKeys: 3,
            cachePrefix: 'test_cache',
            ttl: 60,
            redisConnected: true,
            mysqlConnected: true
          }
        },
        message: 'Cache statistics retrieved'
      });
    });
  });
});
