import mysql from 'mysql2/promise';
import { DatabaseConfig, Post, User } from '../types';

class MySQLService {
  private connection: mysql.Connection | null = null;
  private isConnectedFlag: boolean = false;

  constructor() {
    // Connection will be established in connect()
  }

  async connect(): Promise<void> {
    try {
      const config: DatabaseConfig = {
        host: process.env.MYSQL_HOST || 'localhost',
        port: parseInt(process.env.MYSQL_PORT || '3306'),
        database: process.env.MYSQL_DATABASE || 'energex_db',
        user: process.env.MYSQL_USER || 'energex_user',
        password: process.env.MYSQL_PASSWORD || 'energex_password'
      };

      this.connection = await mysql.createConnection({
        host: config.host,
        port: config.port,
        user: config.user,
        password: config.password,
        database: config.database,
        charset: 'utf8mb4'
      });

      this.isConnectedFlag = true;
      console.log('MySQL connection established');
    } catch (error) {
      console.error('Failed to connect to MySQL:', error);
      this.isConnectedFlag = false;
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      if (this.connection) {
        await this.connection.end();
        this.connection = null;
        this.isConnectedFlag = false;
        console.log('MySQL connection closed');
      }
    } catch (error) {
      console.error('Failed to disconnect from MySQL:', error);
    }
  }

  isConnected(): boolean {
    return this.isConnectedFlag && this.connection !== null;
  }

  private ensureConnection(): void {
    if (!this.connection || !this.isConnectedFlag) {
      throw new Error('MySQL connection not established');
    }
  }

  async getAllPosts(): Promise<Post[]> {
    this.ensureConnection();
    
    try {
      const [rows] = await this.connection!.execute(`
        SELECT 
          p.id,
          p.title,
          p.content,
          p.user_id,
          p.created_at,
          p.updated_at,
          u.name as user_name,
          u.email as user_email
        FROM posts p
        LEFT JOIN users u ON p.user_id = u.id
        ORDER BY p.created_at DESC
      `);

      return (rows as any[]).map(row => ({
        id: row.id,
        title: row.title,
        content: row.content,
        user_id: row.user_id,
        created_at: row.created_at,
        updated_at: row.updated_at,
        user: {
          id: row.user_id,
          name: row.user_name,
          email: row.user_email,
          created_at: row.created_at,
          updated_at: row.updated_at
        }
      }));
    } catch (error) {
      console.error('Error fetching all posts:', error);
      throw error;
    }
  }

  async getPostById(id: number): Promise<Post | null> {
    this.ensureConnection();
    
    try {
      const [rows] = await this.connection!.execute(`
        SELECT 
          p.id,
          p.title,
          p.content,
          p.user_id,
          p.created_at,
          p.updated_at,
          u.name as user_name,
          u.email as user_email
        FROM posts p
        LEFT JOIN users u ON p.user_id = u.id
        WHERE p.id = ?
      `, [id]);

      const row = (rows as any[])[0];
      if (!row) {
        return null;
      }

      return {
        id: row.id,
        title: row.title,
        content: row.content,
        user_id: row.user_id,
        created_at: row.created_at,
        updated_at: row.updated_at,
        user: {
          id: row.user_id,
          name: row.user_name,
          email: row.user_email,
          created_at: row.created_at,
          updated_at: row.updated_at
        }
      };
    } catch (error) {
      console.error('Error fetching post by ID:', error);
      throw error;
    }
  }

  async getUserById(id: number): Promise<User | null> {
    this.ensureConnection();
    
    try {
      const [rows] = await this.connection!.execute(`
        SELECT id, name, email, email_verified_at, created_at, updated_at
        FROM users
        WHERE id = ?
      `, [id]);

      const row = (rows as any[])[0];
      if (!row) {
        return null;
      }

      return {
        id: row.id,
        name: row.name,
        email: row.email,
        email_verified_at: row.email_verified_at,
        created_at: row.created_at,
        updated_at: row.updated_at
      };
    } catch (error) {
      console.error('Error fetching user by ID:', error);
      throw error;
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      this.ensureConnection();
      await this.connection!.execute('SELECT 1');
      return true;
    } catch (error) {
      console.error('MySQL connection test failed:', error);
      return false;
    }
  }
}

export const mysqlService = new MySQLService();
