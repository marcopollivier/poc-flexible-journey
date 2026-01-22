package api

import (
	"github.com/gin-gonic/gin"
	"github.com/marcopollivier/poc-journey/internal/journey"
)

// SetupRoutes configura todas as rotas da API
func SetupRoutes(router *gin.Engine, engine *journey.Engine) {
	// Middleware global
	router.Use(gin.Logger())
	router.Use(gin.Recovery())
	router.Use(corsMiddleware())

	// Health check
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok", "service": "acquisition-journey-bff"})
	})

	// API routes
	api := router.Group("/api/v1")
	{
		// Journey management
		journeyHandler := NewJourneyHandler(engine)

		// Journey routes
		journeyGroup := api.Group("/journeys")
		{
			journeyGroup.POST("/start", journeyHandler.StartJourney)
			journeyGroup.GET("/:journeyID/users/:userID/current", journeyHandler.GetCurrentScreen)
			journeyGroup.GET("/:journeyID/users/:userID/available", journeyHandler.GetAvailableScreens)
			journeyGroup.POST("/navigate", journeyHandler.NavigateToScreen)
		}

		// Screen management (admin routes)
		screenHandler := NewScreenHandler(engine)
		screenGroup := api.Group("/screens")
		{
			screenGroup.GET("/", screenHandler.ListScreens)
			screenGroup.GET("/:id", screenHandler.GetScreen)
			screenGroup.POST("/", screenHandler.CreateScreen)
			screenGroup.PUT("/:id", screenHandler.UpdateScreen)
			screenGroup.DELETE("/:id", screenHandler.DeleteScreen)
		}

		// Journey configuration (admin routes)
		journeyConfigGroup := api.Group("/admin/journeys")
		{
			journeyConfigGroup.GET("/", journeyHandler.ListJourneys)
			journeyConfigGroup.GET("/:id", journeyHandler.GetJourney)
			journeyConfigGroup.POST("/", journeyHandler.CreateJourney)
			journeyConfigGroup.PUT("/:id", journeyHandler.UpdateJourney)
			journeyConfigGroup.DELETE("/:id", journeyHandler.DeleteJourney)
		}

		// User state management
		userStateHandler := NewUserStateHandler(engine)
		userStateGroup := api.Group("/users/:userID")
		{
			userStateGroup.GET("/journeys", userStateHandler.GetUserJourneys)
			userStateGroup.GET("/journeys/:journeyID/state", userStateHandler.GetUserState)
			userStateGroup.POST("/journeys/:journeyID/abandon", userStateHandler.AbandonJourney)
		}
	}
}

// corsMiddleware configura CORS
func corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Credentials", "true")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Header("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}
