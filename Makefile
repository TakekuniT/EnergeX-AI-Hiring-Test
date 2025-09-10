# EnergeX AI Hiring Test - Makefile
# Provides convenient commands for development and deployment

.PHONY: help install build start stop restart logs test clean

# Default target
help: ## Show this help message
	@echo "EnergeX AI Hiring Test - Available Commands:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# Development Commands
install: ## Install all dependencies
	@echo "Installing dependencies..."
	@cd backend-lumen && composer install
	@cd backend-nodejs && npm install
	@cd frontend-react && npm install

build: ## Build all services
	@echo "Building all services..."
	docker-compose build

start: ## Start all services
	@echo "Starting all services..."
	docker-compose up -d

stop: ## Stop all services
	@echo "Stopping all services..."
	docker-compose down

restart: ## Restart all services
	@echo "Restarting all services..."
	docker-compose restart

logs: ## Show logs for all services
	docker-compose logs -f

# Service-specific commands
start-lumen: ## Start only Lumen API
	docker-compose up -d lumen-api mysql redis

start-nodejs: ## Start only Node.js cache service
	docker-compose up -d nodejs-cache redis mysql

start-frontend: ## Start only React frontend
	docker-compose up -d react-frontend

start-db: ## Start only database services
	docker-compose up -d mysql redis

# Testing Commands
test: ## Run all tests
	@echo "Running all tests..."
	@cd backend-lumen && ./vendor/bin/phpunit
	@cd backend-nodejs && npm test
	@cd frontend-react && npm test

test-lumen: ## Run Lumen tests
	@echo "Running Lumen tests..."
	@cd backend-lumen && ./vendor/bin/phpunit

test-nodejs: ## Run Node.js tests
	@echo "Running Node.js tests..."
	@cd backend-nodejs && npm test

test-frontend: ## Run React tests
	@echo "Running React tests..."
	@cd frontend-react && npm test

test-coverage: ## Run tests with coverage
	@echo "Running tests with coverage..."
	@cd backend-lumen && ./vendor/bin/phpunit --coverage-html coverage
	@cd backend-nodejs && npm run test:coverage
	@cd frontend-react && npm test -- --coverage

# Development Commands
dev: ## Start development environment
	@echo "Starting development environment..."
	docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d

dev-logs: ## Show development logs
	docker-compose -f docker-compose.yml -f docker-compose.dev.yml logs -f

# Database Commands
migrate: ## Run database migrations
	@echo "Running database migrations..."
	docker-compose exec lumen-api php artisan migrate

migrate-fresh: ## Fresh database migration with seeding
	@echo "Running fresh database migration..."
	docker-compose exec lumen-api php artisan migrate:fresh --seed

seed: ## Seed the database
	@echo "Seeding the database..."
	docker-compose exec lumen-api php artisan db:seed

# Cache Commands
clear-cache: ## Clear all caches
	@echo "Clearing all caches..."
	docker-compose exec lumen-api php artisan cache:clear
	docker-compose exec redis redis-cli FLUSHALL

cache-stats: ## Show cache statistics
	@echo "Cache statistics:"
	@curl -s http://localhost:3001/cache/stats | jq

# Health Check Commands
health: ## Check health of all services
	@echo "Checking service health..."
	@echo "Lumen API:"
	@curl -s http://localhost:8000/ | jq
	@echo "Node.js Cache:"
	@curl -s http://localhost:3001/health | jq
	@echo "React Frontend:"
	@curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/
	@echo ""

# Cleanup Commands
clean: ## Clean up containers, volumes, and images
	@echo "Cleaning up..."
	docker-compose down -v --rmi all
	docker system prune -f

clean-volumes: ## Clean up volumes only
	@echo "Cleaning up volumes..."
	docker-compose down -v

clean-images: ## Clean up images only
	@echo "Cleaning up images..."
	docker-compose down --rmi all

# Production Commands
prod-build: ## Build production images
	@echo "Building production images..."
	docker-compose -f docker-compose.prod.yml build

prod-start: ## Start production environment
	@echo "Starting production environment..."
	docker-compose -f docker-compose.prod.yml up -d

prod-logs: ## Show production logs
	docker-compose -f docker-compose.prod.yml logs -f

# Backup Commands
backup-db: ## Backup database
	@echo "Backing up database..."
	@mkdir -p backups
	@docker exec energex-mysql mysqldump -u root -prootpassword energex_db > backups/backup_$(shell date +%Y%m%d_%H%M%S).sql
	@echo "Database backup completed"

restore-db: ## Restore database from backup (usage: make restore-db BACKUP_FILE=backups/backup_20240101_120000.sql)
	@echo "Restoring database from $(BACKUP_FILE)..."
	@docker exec -i energex-mysql mysql -u root -prootpassword energex_db < $(BACKUP_FILE)
	@echo "Database restore completed"

# Monitoring Commands
stats: ## Show container statistics
	docker stats

ps: ## Show running containers
	docker-compose ps

# Setup Commands
setup: ## Initial setup of the project
	@echo "Setting up EnergeX project..."
	@make install
	@make build
	@make start
	@sleep 10
	@make migrate
	@echo "Setup completed! Visit http://localhost:3000"

# Documentation Commands
docs: ## Generate documentation
	@echo "Generating documentation..."
	@cd docs && make html

# Linting Commands
lint: ## Run linting for all services
	@echo "Running linting..."
	@cd backend-nodejs && npm run lint
	@cd frontend-react && npm run lint

lint-fix: ## Fix linting issues
	@echo "Fixing linting issues..."
	@cd backend-nodejs && npm run lint:fix
	@cd frontend-react && npm run lint:fix
