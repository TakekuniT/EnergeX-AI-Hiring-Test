# Testing Guide

## Overview

The EnergeX application includes comprehensive testing for all components:

- **Backend (Lumen)**: PHPUnit tests for API endpoints and authentication
- **Backend (Node.js)**: Jest tests for cache service and Redis operations
- **Frontend (React)**: Jest and React Testing Library tests for components

## Running Tests

### All Tests

```bash
# Run all tests using Docker
docker-compose exec lumen-api ./vendor/bin/phpunit
docker-compose exec nodejs-cache npm test
docker-compose exec react-frontend npm test
```

### Backend Tests (Lumen)

```bash
cd backend-lumen

# Install dependencies
composer install

# Run all tests
./vendor/bin/phpunit

# Run specific test file
./vendor/bin/phpunit tests/Feature/AuthTest.php

# Run with coverage
./vendor/bin/phpunit --coverage-html coverage

# Run with verbose output
./vendor/bin/phpunit --verbose
```

### Backend Tests (Node.js)

```bash
cd backend-nodejs

# Install dependencies
npm install

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- cache.test.ts
```

### Frontend Tests (React)

```bash
cd frontend-react

# Install dependencies
npm install

# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test -- --testPathPattern=AuthForm.test.tsx
```

## Test Structure

### Backend (Lumen) Tests

```
backend-lumen/tests/
├── Feature/
│   ├── AuthTest.php          # Authentication tests
│   └── PostTest.php          # Posts API tests
├── Unit/
│   ├── UserTest.php          # User model tests
│   └── PostTest.php          # Post model tests
└── TestCase.php              # Base test class
```

**Test Categories:**
- **Feature Tests**: Test complete API endpoints and workflows
- **Unit Tests**: Test individual models and components

### Backend (Node.js) Tests

```
backend-nodejs/tests/
├── cache.test.ts             # Cache service tests
├── redis.test.ts             # Redis service tests
├── mysql.test.ts             # MySQL service tests
└── setup.ts                  # Test setup and configuration
```

**Test Categories:**
- **Service Tests**: Test individual services (Redis, MySQL)
- **Integration Tests**: Test service interactions
- **Cache Tests**: Test caching logic and performance

### Frontend (React) Tests

```
frontend-react/src/
├── components/
│   ├── __tests__/
│   │   ├── Layout.test.tsx
│   │   ├── PostCard.test.tsx
│   │   ├── PostForm.test.tsx
│   │   └── AuthForm.test.tsx
├── pages/
│   ├── __tests__/
│   │   ├── Dashboard.test.tsx
│   │   ├── Login.test.tsx
│   │   └── Register.test.tsx
├── hooks/
│   ├── __tests__/
│   │   ├── useAuth.test.ts
│   │   └── usePosts.test.ts
└── services/
    └── __tests__/
        └── api.test.ts
```

## Test Examples

### Backend (Lumen) Test Example

```php
<?php

namespace Tests\Feature;

use App\Models\User;
use Tests\TestCase;

class AuthTest extends TestCase
{
    public function test_user_can_register()
    {
        $userData = [
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'password' => 'password123',
        ];

        $response = $this->postJson('/api/register', $userData);

        $response->assertStatus(201)
                ->assertJson([
                    'success' => true,
                    'message' => 'User registered successfully'
                ]);

        $this->assertDatabaseHas('users', [
            'name' => 'John Doe',
            'email' => 'john@example.com'
        ]);
    }
}
```

### Backend (Node.js) Test Example

```typescript
import request from 'supertest';
import { cacheController } from '../src/controllers/cacheController';

describe('Cache Controller', () => {
  it('should return posts from cache when available', async () => {
    const mockPosts = [
      {
        id: 1,
        title: 'Test Post',
        content: 'Test content',
        user_id: 1,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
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
  });
});
```

### Frontend (React) Test Example

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { AuthForm } from '../AuthForm';

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

test('renders login form', () => {
  const queryClient = createTestQueryClient();
  
  render(
    <QueryClientProvider client={queryClient}>
      <AuthForm mode="login" onModeChange={jest.fn()} />
    </QueryClientProvider>
  );

  expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
});
```

## Test Configuration

### PHPUnit Configuration

```xml
<!-- backend-lumen/phpunit.xml -->
<phpunit xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:noNamespaceSchemaLocation="https://schema.phpunit.de/9.5/phpunit.xsd"
         bootstrap="vendor/autoload.php"
         colors="true">
    <testsuites>
        <testsuite name="Application Test Suite">
            <directory>./tests/</directory>
        </testsuite>
    </testsuites>
    <php>
        <env name="APP_ENV" value="testing"/>
        <env name="DB_CONNECTION" value="sqlite"/>
        <env name="DB_DATABASE" value=":memory:"/>
    </php>
</phpunit>
```

### Jest Configuration

```javascript
// backend-nodejs/jest.config.js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/index.ts'
  ],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts']
};
```

## Test Data and Fixtures

### Database Seeding

```php
// backend-lumen/database/factories/UserFactory.php
class UserFactory extends Factory
{
    protected $model = User::class;

    public function definition()
    {
        return [
            'name' => $this->faker->name(),
            'email' => $this->faker->unique()->safeEmail(),
            'password' => Hash::make('password'),
        ];
    }
}
```

### Mock Data

```typescript
// backend-nodejs/tests/mocks/posts.ts
export const mockPosts = [
  {
    id: 1,
    title: 'Test Post 1',
    content: 'Test content 1',
    user_id: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
];
```

## Continuous Integration

### GitHub Actions

The CI pipeline runs tests automatically on every push and pull request:

```yaml
# .github/workflows/ci.yml
- name: Run PHPUnit tests
  working-directory: ./backend-lumen
  run: ./vendor/bin/phpunit --coverage-clover coverage.xml

- name: Run Jest tests
  working-directory: ./backend-nodejs
  run: npm test -- --coverage

- name: Run React tests
  working-directory: ./frontend-react
  run: npm test -- --coverage --watchAll=false
```

## Coverage Reports

### Generate Coverage Reports

```bash
# Backend (Lumen)
cd backend-lumen
./vendor/bin/phpunit --coverage-html coverage

# Backend (Node.js)
cd backend-nodejs
npm run test:coverage

# Frontend (React)
cd frontend-react
npm test -- --coverage
```

### Coverage Targets

- **Backend (Lumen)**: > 80% code coverage
- **Backend (Node.js)**: > 85% code coverage
- **Frontend (React)**: > 75% code coverage

## Performance Testing

### Load Testing

```bash
# Install Apache Bench
sudo apt-get install apache2-utils

# Test API endpoints
ab -n 1000 -c 10 http://localhost:8000/api/posts
ab -n 1000 -c 10 http://localhost:3001/cache/posts
```

### Cache Performance Testing

```typescript
// Test cache hit/miss ratios
describe('Cache Performance', () => {
  it('should have high cache hit ratio', async () => {
    // Make multiple requests
    for (let i = 0; i < 100; i++) {
      await request(app).get('/cache/posts');
    }
    
    // Check cache statistics
    const stats = await getCacheStats();
    expect(stats.hitRatio).toBeGreaterThan(0.8);
  });
});
```

## Debugging Tests

### Backend (Lumen)

```bash
# Run tests with debug output
./vendor/bin/phpunit --debug

# Run specific test with verbose output
./vendor/bin/phpunit --verbose tests/Feature/AuthTest.php::test_user_can_register
```

### Backend (Node.js)

```bash
# Run tests with debug output
DEBUG=* npm test

# Run single test file
npm test -- --testNamePattern="should return posts from cache"
```

### Frontend (React)

```bash
# Run tests with debug output
npm test -- --verbose

# Run tests in debug mode
npm test -- --runInBand --detectOpenHandles
```

## Best Practices

1. **Test Isolation**: Each test should be independent
2. **Mock External Dependencies**: Use mocks for database, Redis, and API calls
3. **Test Data Cleanup**: Clean up test data after each test
4. **Meaningful Test Names**: Use descriptive test names
5. **Assert Specific Behavior**: Test specific outcomes, not implementation details
6. **Cover Edge Cases**: Test error conditions and edge cases
7. **Keep Tests Fast**: Optimize tests for speed
8. **Regular Test Maintenance**: Update tests when code changes
