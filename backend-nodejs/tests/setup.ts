import dotenv from 'dotenv';

// Load test environment variables
dotenv.config({ path: '.env.test' });

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.REDIS_HOST = 'localhost';
process.env.REDIS_PORT = '6379';
process.env.MYSQL_HOST = 'localhost';
process.env.MYSQL_PORT = '3306';
process.env.MYSQL_DATABASE = 'energex_test_db';
process.env.MYSQL_USER = 'energex_user';
process.env.MYSQL_PASSWORD = 'energex_password';
process.env.CACHE_PREFIX = 'test_cache';
process.env.CACHE_TTL = '60';

// Global test timeout
jest.setTimeout(10000);
