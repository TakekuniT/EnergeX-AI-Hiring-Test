import { createClient, RedisClientType } from 'redis';
import { RedisConfig } from '../types';

class RedisService {
  private client: RedisClientType;
  private isConnectedFlag: boolean = false;

  constructor() {
    const config: RedisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD || undefined,
      db: parseInt(process.env.REDIS_DB || '0')
    };

    this.client = createClient({
      socket: {
        host: config.host,
        port: config.port
      },
      password: config.password,
      database: config.db
    });

    this.client.on('error', (err) => {
      console.error('Redis Client Error:', err);
      this.isConnectedFlag = false;
    });

    this.client.on('connect', () => {
      console.log('Redis Client Connected');
      this.isConnectedFlag = true;
    });

    this.client.on('disconnect', () => {
      console.log('Redis Client Disconnected');
      this.isConnectedFlag = false;
    });
  }

  async connect(): Promise<void> {
    try {
      await this.client.connect();
      this.isConnectedFlag = true;
    } catch (error) {
      console.error('Failed to connect to Redis:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.client.disconnect();
      this.isConnectedFlag = false;
    } catch (error) {
      console.error('Failed to disconnect from Redis:', error);
    }
  }

  isConnected(): boolean {
    return this.isConnectedFlag;
  }

  async get(key: string): Promise<string | null> {
    try {
      return await this.client.get(key);
    } catch (error) {
      console.error('Redis GET error:', error);
      return null;
    }
  }

  async set(key: string, value: string, ttl?: number): Promise<boolean> {
    try {
      if (ttl) {
        await this.client.setEx(key, ttl, value);
      } else {
        await this.client.set(key, value);
      }
      return true;
    } catch (error) {
      console.error('Redis SET error:', error);
      return false;
    }
  }

  async del(key: string): Promise<boolean> {
    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      console.error('Redis DEL error:', error);
      return false;
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Redis EXISTS error:', error);
      return false;
    }
  }

  async keys(pattern: string): Promise<string[]> {
    try {
      return await this.client.keys(pattern);
    } catch (error) {
      console.error('Redis KEYS error:', error);
      return [];
    }
  }

  async flushAll(): Promise<boolean> {
    try {
      await this.client.flushAll();
      return true;
    } catch (error) {
      console.error('Redis FLUSHALL error:', error);
      return false;
    }
  }

  async getWithPrefix(prefix: string, key: string): Promise<string | null> {
    return this.get(`${prefix}:${key}`);
  }

  async setWithPrefix(prefix: string, key: string, value: string, ttl?: number): Promise<boolean> {
    return this.set(`${prefix}:${key}`, value, ttl);
  }

  async delWithPrefix(prefix: string, key: string): Promise<boolean> {
    return this.del(`${prefix}:${key}`);
  }

  async existsWithPrefix(prefix: string, key: string): Promise<boolean> {
    return this.exists(`${prefix}:${key}`);
  }
}

export const redisService = new RedisService();
