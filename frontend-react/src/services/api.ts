import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  AuthResponse, 
  PostsResponse, 
  PostResponse, 
  LoginFormData, 
  RegisterFormData, 
  PostFormData,
  ApiError 
} from '../types';

class ApiService {
  private api: AxiosInstance;
  private cacheApi: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.cacheApi = axios.create({
      baseURL: process.env.REACT_APP_CACHE_API_URL || 'http://localhost:3001',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle errors
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(data: RegisterFormData): Promise<AuthResponse> {
    const response = await this.api.post('/api/register', {
      name: data.name,
      email: data.email,
      password: data.password,
    });
    return response.data;
  }

  async login(data: LoginFormData): Promise<AuthResponse> {
    const response = await this.api.post('/api/login', data);
    return response.data;
  }

  async getMe(): Promise<AuthResponse> {
    const response = await this.api.get('/api/me');
    return response.data;
  }

  async logout(): Promise<AuthResponse> {
    const response = await this.api.post('/api/logout');
    return response.data;
  }

  async refreshToken(): Promise<AuthResponse> {
    const response = await this.api.post('/api/refresh');
    return response.data;
  }

  // Posts endpoints
  async getPosts(): Promise<PostsResponse> {
    const response = await this.api.get('/api/posts');
    return response.data;
  }

  async getPost(id: number): Promise<PostResponse> {
    const response = await this.api.get(`/api/posts/${id}`);
    return response.data;
  }

  async createPost(data: PostFormData): Promise<PostResponse> {
    const response = await this.api.post('/api/posts', data);
    return response.data;
  }

  async updatePost(id: number, data: PostFormData): Promise<PostResponse> {
    const response = await this.api.put(`/api/posts/${id}`, data);
    return response.data;
  }

  async deletePost(id: number): Promise<{ success: boolean; message: string }> {
    const response = await this.api.delete(`/api/posts/${id}`);
    return response.data;
  }

  // Cache endpoints
  async getCachedPosts(): Promise<PostsResponse> {
    const response = await this.cacheApi.get('/cache/posts');
    return response.data;
  }

  async getCachedPost(id: number): Promise<PostResponse> {
    const response = await this.cacheApi.get(`/cache/posts/${id}`);
    return response.data;
  }

  async clearPostsCache(): Promise<{ success: boolean; message: string }> {
    const response = await this.cacheApi.delete('/cache/posts');
    return response.data;
  }

  async getCacheStats(): Promise<{ success: boolean; data: { stats: any } }> {
    const response = await this.cacheApi.get('/cache/stats');
    return response.data;
  }

  // Health check
  async healthCheck(): Promise<{ success: boolean; message: string }> {
    const response = await this.api.get('/');
    return response.data;
  }

  async cacheHealthCheck(): Promise<{ success: boolean; message: string }> {
    const response = await this.cacheApi.get('/health');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
