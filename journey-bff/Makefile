.PHONY: help build run test clean docker-up docker-down

# Show help
help:
	@echo "Available commands:"
	@echo "  build      - Build the Go application"
	@echo "  run        - Run the application locally"
	@echo "  test       - Run tests"
	@echo "  clean      - Clean build artifacts"
	@echo "  docker-up  - Start all services with docker-compose"
	@echo "  docker-down- Stop all services"
	@echo "  deps       - Download dependencies"

# Build the application
build:
	go build -o bin/journey-bff .

# Run the application locally
run:
	go run .

# Run tests
test:
	go test ./...

# Clean build artifacts
clean:
	rm -rf bin/

# Start services with docker-compose
docker-up:
	docker-compose up -d postgres
	@echo "Waiting for PostgreSQL to be ready..."
	@sleep 5
	@echo "PostgreSQL is ready!"

# Stop all services
docker-down:
	docker-compose down

# Download dependencies
deps:
	go mod download
	go mod tidy

# Run with live reload (requires air: go install github.com/cosmtrek/air@latest)
dev:
	air