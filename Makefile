.PHONY: help build run test clean seed docker-up docker-down

# Default target
help: ## Show this help message
	@echo "Available commands:"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# Build the application
build: ## Build the application binary
	@echo "Building application..."
	go build -o bin/api cmd/api/main.go
	go build -o bin/seed cmd/seed/main.go
	@echo "Build complete!"

# Run the application locally
run: ## Run the application locally
	@echo "Starting application..."
	go run cmd/api/main.go

# Run with auto-reload (requires air: go install github.com/cosmtrek/air@latest)
dev: ## Run with auto-reload (requires air)
	@echo "Starting development server with auto-reload..."
	air -c .air.toml

# Run tests
test: ## Run tests
	@echo "Running tests..."
	go test -v ./...

# Run tests with coverage
test-coverage: ## Run tests with coverage
	@echo "Running tests with coverage..."
	go test -v -coverprofile=coverage.out ./...
	go tool cover -html=coverage.out -o coverage.html
	@echo "Coverage report generated: coverage.html"

# Format code
fmt: ## Format code
	@echo "Formatting code..."
	go fmt ./...
	@echo "Code formatted!"

# Lint code (requires golangci-lint)
lint: ## Lint code
	@echo "Linting code..."
	golangci-lint run
	@echo "Linting complete!"

# Clean build artifacts
clean: ## Clean build artifacts
	@echo "Cleaning..."
	rm -rf bin/
	rm -f coverage.out coverage.html
	@echo "Clean complete!"

# Seed database with sample data
seed: ## Seed database with sample data
	@echo "Seeding database..."
	go run cmd/seed/main.go
	@echo "Database seeded!"

# Start MongoDB with Docker
docker-up: ## Start MongoDB with Docker
	@echo "Starting MongoDB with Docker..."
	docker-compose up -d
	@echo "MongoDB started! Access Mongo Express at http://localhost:8081"

# Stop Docker containers
docker-down: ## Stop Docker containers
	@echo "Stopping Docker containers..."
	docker-compose down
	@echo "Docker containers stopped!"

# Full setup (MongoDB + Seed + Run)
setup: docker-up ## Full setup: start MongoDB, seed data, and run application
	@echo "Waiting for MongoDB to be ready..."
	@sleep 5
	@make seed
	@make run

# Install development dependencies
install-deps: ## Install development dependencies
	@echo "Installing development dependencies..."
	go install github.com/cosmtrek/air@latest
	go install github.com/golangci/golangci-lint/cmd/golangci-lint@latest
	@echo "Dependencies installed!"

# Generate Go modules
mod-tidy: ## Tidy Go modules
	@echo "Tidying Go modules..."
	go mod tidy
	@echo "Go modules tidied!"

# Build Docker image
docker-build: ## Build Docker image
	@echo "Building Docker image..."
	docker build -t acquisition-journey-bff .
	@echo "Docker image built!"

# Show application logs
logs: ## Show Docker logs
	docker-compose logs -f

# Run database migrations (if implemented)
migrate: ## Run database migrations
	@echo "Running migrations..."
	# Add migration command here when implemented
	@echo "Migrations complete!"

# Backup database
backup: ## Backup MongoDB database
	@echo "Backing up database..."
	docker exec acquisition-journey-mongo mongodump --db acquisition_journey --out /tmp/backup
	docker cp acquisition-journey-mongo:/tmp/backup ./backup
	@echo "Database backup created in ./backup"

# Restore database
restore: ## Restore MongoDB database from backup
	@echo "Restoring database..."
	docker cp ./backup acquisition-journey-mongo:/tmp/
	docker exec acquisition-journey-mongo mongorestore --db acquisition_journey /tmp/backup/acquisition_journey
	@echo "Database restored!"

# API documentation (when implemented)
docs: ## Generate API documentation
	@echo "Generating API documentation..."
	# Add swagger generation command here when implemented
	@echo "API documentation generated!"

# Performance test
perf: ## Run performance tests
	@echo "Running performance tests..."
	# Add performance testing command here (e.g., with wrk or hey)
	@echo "Performance tests complete!"

# Security scan
security: ## Run security scan
	@echo "Running security scan..."
	go install golang.org/x/vuln/cmd/govulncheck@latest
	govulncheck ./...
	@echo "Security scan complete!"