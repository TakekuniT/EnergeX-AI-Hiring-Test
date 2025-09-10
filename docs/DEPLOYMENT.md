# Deployment Guide

## Prerequisites

- Docker & Docker Compose
- Git
- At least 4GB RAM
- 10GB free disk space

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd EnergeX-AI-Hiring-Test
```

### 2. Environment Setup

Copy the environment files and update them with your configuration:

```bash
# Backend Lumen
cp backend-lumen/env.example backend-lumen/.env

# Backend Node.js
cp backend-nodejs/env.example backend-nodejs/.env

# Update the .env files with your configuration
```

### 3. Start All Services

```bash
docker-compose up -d
```

This will start:
- MySQL database (port 3306)
- Redis cache (port 6379)
- Lumen API (port 8000)
- Node.js Cache API (port 3001)
- React Frontend (port 3000)
- Nginx reverse proxy (port 80)

### 4. Verify Installation

```bash
# Check if all services are running
docker-compose ps

# Check logs
docker-compose logs

# Test the APIs
curl http://localhost:8000/
curl http://localhost:3001/health
curl http://localhost:3000/
```

## Manual Setup (Without Docker)

### Backend (Lumen)

```bash
cd backend-lumen

# Install dependencies
composer install

# Copy environment file
cp env.example .env

# Generate application key
php artisan key:generate

# Run migrations
php artisan migrate

# Start the server
php -S localhost:8000 -t public
```

### Backend (Node.js)

```bash
cd backend-nodejs

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# Build TypeScript
npm run build

# Start the server
npm start
```

### Frontend (React)

```bash
cd frontend-react

# Install dependencies
npm install

# Start development server
npm start
```

### Database Setup

```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE energex_db;
CREATE USER 'energex_user'@'localhost' IDENTIFIED BY 'energex_password';
GRANT ALL PRIVILEGES ON energex_db.* TO 'energex_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Run migrations
cd backend-lumen
php artisan migrate
```

### Redis Setup

```bash
# Install and start Redis
# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis-server

# macOS
brew install redis
brew services start redis

# Verify Redis is running
redis-cli ping
```

## Production Deployment

### 1. Environment Configuration

Update production environment variables:

```bash
# backend-lumen/.env
APP_ENV=production
APP_DEBUG=false
DB_HOST=your-mysql-host
DB_DATABASE=your-database
DB_USERNAME=your-username
DB_PASSWORD=your-secure-password
JWT_SECRET=your-super-secure-jwt-secret

# backend-nodejs/.env
NODE_ENV=production
MYSQL_HOST=your-mysql-host
MYSQL_DATABASE=your-database
MYSQL_USER=your-username
MYSQL_PASSWORD=your-secure-password
```

### 2. Docker Production Build

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Start production services
docker-compose -f docker-compose.prod.yml up -d
```

### 3. SSL/HTTPS Setup

For production, set up SSL certificates:

```bash
# Using Let's Encrypt with Certbot
sudo certbot --nginx -d yourdomain.com

# Or use your own certificates
# Update nginx configuration with SSL settings
```

### 4. Database Backup

Set up automated database backups:

```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
docker exec energex-mysql mysqldump -u root -p$MYSQL_ROOT_PASSWORD energex_db > backup_$DATE.sql

# Add to crontab for daily backups
# 0 2 * * * /path/to/backup.sh
```

## Monitoring and Logging

### Application Logs

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f lumen-api
docker-compose logs -f nodejs-cache
docker-compose logs -f mysql
docker-compose logs -f redis
```

### Health Checks

```bash
# API Health
curl http://localhost:8000/
curl http://localhost:3001/health

# Database Health
docker exec energex-mysql mysqladmin ping

# Redis Health
docker exec energex-redis redis-cli ping
```

### Performance Monitoring

```bash
# Container resource usage
docker stats

# Database performance
docker exec energex-mysql mysql -u root -p$MYSQL_ROOT_PASSWORD -e "SHOW PROCESSLIST;"

# Redis memory usage
docker exec energex-redis redis-cli info memory
```

## Scaling

### Horizontal Scaling

```yaml
# docker-compose.scale.yml
version: '3.8'
services:
  lumen-api:
    deploy:
      replicas: 3
  nodejs-cache:
    deploy:
      replicas: 2
  react-frontend:
    deploy:
      replicas: 2
```

```bash
# Scale services
docker-compose -f docker-compose.scale.yml up -d
```

### Load Balancer Configuration

```nginx
# nginx.conf for load balancing
upstream lumen_api {
    server lumen-api-1:8000;
    server lumen-api-2:8000;
    server lumen-api-3:8000;
}

upstream nodejs_cache {
    server nodejs-cache-1:3001;
    server nodejs-cache-2:3001;
}
```

## Troubleshooting

### Common Issues

1. **Port Conflicts**
   ```bash
   # Check what's using the ports
   lsof -i :8000
   lsof -i :3001
   lsof -i :3000
   ```

2. **Database Connection Issues**
   ```bash
   # Check MySQL logs
   docker-compose logs mysql
   
   # Test connection
   docker exec energex-mysql mysql -u energex_user -p energex_db
   ```

3. **Redis Connection Issues**
   ```bash
   # Check Redis logs
   docker-compose logs redis
   
   # Test connection
   docker exec energex-redis redis-cli ping
   ```

4. **Memory Issues**
   ```bash
   # Check memory usage
   docker stats
   
   # Increase Docker memory limit
   # Docker Desktop: Settings > Resources > Memory
   ```

### Reset Everything

```bash
# Stop all services
docker-compose down

# Remove volumes (WARNING: This will delete all data)
docker-compose down -v

# Remove images
docker-compose down --rmi all

# Start fresh
docker-compose up -d
```

## Security Considerations

1. **Change Default Passwords**
   - Update MySQL root password
   - Update JWT secret
   - Use strong passwords for all services

2. **Network Security**
   - Use firewall rules
   - Restrict database access
   - Use VPN for remote access

3. **Regular Updates**
   - Keep Docker images updated
   - Update dependencies regularly
   - Monitor security advisories

4. **Backup Strategy**
   - Regular database backups
   - Configuration backups
   - Disaster recovery plan
