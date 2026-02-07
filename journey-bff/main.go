package main

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/marcopollivier/poc-journey/journey-bff/internal/config"
	"github.com/marcopollivier/poc-journey/journey-bff/internal/database"
	"github.com/marcopollivier/poc-journey/journey-bff/internal/handlers"
	"github.com/marcopollivier/poc-journey/journey-bff/internal/journey"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Initialize database
	db, err := database.Connect(cfg.DatabaseURL)
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	// Run migrations
	if err := database.Migrate(db); err != nil {
		log.Fatal("Failed to run migrations:", err)
	}

	// Initialize journey engine
	engine := journey.NewEngine(db)

	// Initialize handlers
	journeyHandler := handlers.NewJourneyHandler(engine)

	// Setup routes
	router := gin.Default()

	// CORS middleware for development
	router.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusOK)
			return
		}

		c.Next()
	})

	// Health check
	router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	// Journey routes
	v1 := router.Group("/api/v1")
	{
		v1.POST("/journey/start", journeyHandler.StartJourney)
		v1.POST("/journey/next", journeyHandler.ProcessStep)
		v1.GET("/journey/:sessionId", journeyHandler.GetJourneyState)
		v1.POST("/journey/:sessionId/back", journeyHandler.NavigateBack)
	}

	log.Printf("Server starting on port %s", cfg.Port)
	log.Fatal(router.Run(":" + cfg.Port))
}