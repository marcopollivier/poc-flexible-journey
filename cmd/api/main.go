package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/marcopollivier/poc-journey/internal/api"
	"github.com/marcopollivier/poc-journey/internal/config"
	"github.com/marcopollivier/poc-journey/internal/db"
	"github.com/marcopollivier/poc-journey/internal/journey"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Initialize database
	database, err := db.NewMongoDB(cfg.DatabaseURL)
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}
	defer database.Close()

	// Initialize journey engine
	journeyEngine := journey.NewEngine(database)

	// Setup router
	router := gin.Default()
	api.SetupRoutes(router, journeyEngine)

	// Create server
	server := &http.Server{
		Addr:    cfg.Port,
		Handler: router,
	}

	// Start server in goroutine
	go func() {
		log.Printf("Starting server on port %s", cfg.Port)
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatal("Failed to start server:", err)
		}
	}()

	// Wait for interrupt signal
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server...")

	// Graceful shutdown
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		log.Fatal("Server forced to shutdown:", err)
	}

	log.Println("Server exited")
}
