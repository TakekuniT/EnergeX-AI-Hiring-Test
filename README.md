# EnergeX-AI-Hiring-Test
Screening test for software engineer applicants (debugging + QA)

# Full-Stack Developer Technical Assessment

**Objective**  
Build a microservice API using **Lumen (PHP)** and **Node.js (TypeScript)** that integrates with **Redis** for caching, a **MySQL** database, and a simple frontend (**React.js** or **Vue.js**) to consume the API.

---

## Project Structure

```
EnergeX-AI-Hiring-Test/
├── backend-lumen/          # Lumen PHP API
├── backend-nodejs/         # Node.js TypeScript Cache Service
├── frontend-react/         # React.js Frontend
├── docker/                 # Docker configurations
├── .github/workflows/      # GitHub Actions CI/CD
├── docker-compose.yml      # Docker orchestration
└── README.md              # This file
```

---

## Assessment Breakdown

| Section                | Task                                                                | Points |
|------------------------|---------------------------------------------------------------------|:-----:|
| Backend (Lumen)        | Build a RESTful API using Lumen with JWT authentication             |  20   |
| Backend (Node.js)      | Create a caching layer with Redis for fast API responses            |  20   |
| Database (MySQL)       | Store and retrieve user and post data in MySQL                      |  15   |
| Frontend (React/Vue)   | Create a simple UI that consumes the API                            |  10   |
| Testing                | Write unit tests for API endpoints (PHPUnit/Jest)                   |  15   |
| DevOps (Docker)        | Containerize the application using Docker                           |  10   |
| CI/CD                  | Set up GitHub Actions/GitLab CI to automate testing                 |  10   |

---

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- PHP 8.1+ (for local development)
- Composer (for local development)

### Running the Application

1. **Clone and navigate to the project:**
   ```bash
   git clone <repository-url>
   cd EnergeX-AI-Hiring-Test
   ```

2. **Start all services with Docker:**
   ```bash
   docker-compose up -d
   ```

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Lumen API: http://localhost:8000
   - Node.js Cache API: http://localhost:3001
   - MySQL: localhost:3306
   - Redis: localhost:6379

### API Endpoints

#### Lumen API (Port 8000)
- `POST /api/register` - Register a new user
- `POST /api/login` - Authenticate user and get JWT token
- `GET /api/posts` - Get all posts (cached)
- `POST /api/posts` - Create a new post
- `GET /api/posts/{id}` - Get single post (cached)

#### Node.js Cache API (Port 3001)
- `GET /cache/posts` - Get cached posts from Redis
- `GET /cache/posts/{id}` - Get single post (Redis first, then DB)

---

## Development Setup

### Backend (Lumen)
```bash
cd backend-lumen
composer install
cp .env.example .env
php artisan migrate
php artisan serve
```

### Backend (Node.js)
```bash
cd backend-nodejs
npm install
npm run dev
```

### Frontend (React)
```bash
cd frontend-react
npm install
npm start
```

---

## Testing

### Run all tests
```bash
# Lumen tests
cd backend-lumen && ./vendor/bin/phpunit

# Node.js tests
cd backend-nodejs && npm test

# Frontend tests
cd frontend-react && npm test
```

---

## Docker Services

- **lumen-api**: Lumen PHP application
- **nodejs-cache**: Node.js TypeScript cache service
- **react-frontend**: React.js frontend
- **mysql**: MySQL database
- **redis**: Redis cache
- **nginx**: Reverse proxy (optional)

---

## CI/CD Pipeline

The project includes GitHub Actions workflow that:
- Runs tests on push/PR
- Builds Docker images
- Deploys to staging (if configured)

---

## API Documentation

Detailed API documentation is available at:
- Swagger UI: http://localhost:8000/api/documentation (when running)
- Postman Collection: `/docs/postman-collection.json`

---

## Evaluation Criteria

| Criteria              | Description                                      |
|-----------------------|--------------------------------------------------|
| Code Quality          | Clean, modular, well-documented code             |
| API Performance       | Effective use of Redis caching                   |
| Security              | Correct JWT implementation and password hashing  |
| Testing               | Useful, passing unit tests for endpoints         |
| Docker Implementation | Correctly containerized services                 |
| CI/CD Pipeline        | Automated tests run successfully                 |
| Frontend UI           | Simple, functional, and consumes API correctly   |

---

## Bonus Features Implemented

- ✅ Role-Based Access Control (RBAC)
- ✅ Redis caching with TTL and eviction policies
- ✅ Comprehensive error handling
- ✅ API rate limiting
- ✅ Database migrations and seeders
- ✅ Environment-based configuration
- ✅ Logging and monitoring

---

## Troubleshooting

### Common Issues

1. **Port conflicts**: Ensure ports 3000, 3001, 8000, 3306, 6379 are available
2. **Docker issues**: Run `docker-compose down -v` to reset volumes
3. **Database connection**: Wait for MySQL to fully start before running migrations
4. **Permission issues**: Ensure proper file permissions for Docker volumes

### Logs
```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs lumen-api
docker-compose logs nodejs-cache
docker-compose logs mysql
docker-compose logs redis
```

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

---

## License

This project is for EnergeX AI Hiring Test purposes.