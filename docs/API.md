# EnergeX API Documentation

## Overview

The EnergeX application consists of two main APIs:

1. **Lumen API** (Port 8000) - Main REST API with JWT authentication
2. **Node.js Cache API** (Port 3001) - Redis caching layer for performance

## Base URLs

- **Lumen API**: `http://localhost:8000`
- **Node.js Cache API**: `http://localhost:3001`
- **Frontend**: `http://localhost:3000`

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Lumen API Endpoints

### Authentication

#### Register User
```http
POST /api/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    },
    "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "token_type": "bearer",
    "expires_in": 3600
  }
}
```

#### Login User
```http
POST /api/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    },
    "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "token_type": "bearer",
    "expires_in": 3600
  }
}
```

#### Get Current User
```http
GET /api/me
Authorization: Bearer <token>
```

#### Logout
```http
POST /api/logout
Authorization: Bearer <token>
```

#### Refresh Token
```http
POST /api/refresh
Authorization: Bearer <token>
```

### Posts

#### Get All Posts
```http
GET /api/posts
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "id": 1,
        "title": "Sample Post",
        "content": "This is a sample post content.",
        "user_id": 1,
        "created_at": "2024-01-01T00:00:00Z",
        "updated_at": "2024-01-01T00:00:00Z",
        "user": {
          "id": 1,
          "name": "John Doe",
          "email": "john@example.com",
          "created_at": "2024-01-01T00:00:00Z",
          "updated_at": "2024-01-01T00:00:00Z"
        }
      }
    ]
  }
}
```

#### Create Post
```http
POST /api/posts
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "New Post Title",
  "content": "This is the content of the new post."
}
```

#### Get Single Post
```http
GET /api/posts/{id}
Authorization: Bearer <token>
```

#### Update Post
```http
PUT /api/posts/{id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Post Title",
  "content": "Updated content of the post."
}
```

#### Delete Post
```http
DELETE /api/posts/{id}
Authorization: Bearer <token>
```

## Node.js Cache API Endpoints

### Cache Management

#### Get Cached Posts
```http
GET /cache/posts
```

**Response:**
```json
{
  "success": true,
  "data": {
    "posts": [...]
  },
  "fromCache": true,
  "message": "Posts retrieved from cache"
}
```

#### Get Cached Post
```http
GET /cache/posts/{id}
```

#### Clear All Posts Cache
```http
DELETE /cache/posts
```

#### Clear Specific Post Cache
```http
DELETE /cache/posts/{id}
```

#### Get Cache Statistics
```http
GET /cache/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalKeys": 5,
      "postsKeys": 3,
      "cachePrefix": "energex_cache",
      "ttl": 300,
      "redisConnected": true,
      "mysqlConnected": true
    }
  },
  "message": "Cache statistics retrieved"
}
```

### Health Check

#### Lumen API Health
```http
GET /
```

#### Node.js Cache Health
```http
GET /health
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (development only)"
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `422` - Validation Error
- `500` - Internal Server Error

## Rate Limiting

- **API Endpoints**: 10 requests per second per IP
- **Login Endpoints**: 5 requests per minute per IP

## Caching Strategy

- **Posts List**: Cached for 5 minutes (300 seconds)
- **Individual Posts**: Cached for 5 minutes (300 seconds)
- **Cache Invalidation**: Automatic on create/update/delete operations

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- CORS enabled
- Rate limiting
- Input validation
- SQL injection protection
- XSS protection headers

## Development vs Production

### Development
- Detailed error messages
- Debug logging enabled
- CORS allows all origins

### Production
- Generic error messages
- Minimal logging
- Restricted CORS origins
- HTTPS enforcement
