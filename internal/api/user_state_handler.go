package api

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/marcopollivier/poc-journey/internal/journey"
	"github.com/marcopollivier/poc-journey/internal/models"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type UserStateHandler struct {
	engine *journey.Engine
}

func NewUserStateHandler(engine *journey.Engine) *UserStateHandler {
	return &UserStateHandler{
		engine: engine,
	}
}

// GetUserJourneys retorna todas as jornadas do usuário
func (h *UserStateHandler) GetUserJourneys(c *gin.Context) {
	userID := c.Param("userID")

	// TODO: Implementar busca de jornadas do usuário
	c.JSON(http.StatusOK, gin.H{"message": "get user journeys", "user_id": userID})
}

// GetUserState retorna o estado do usuário em uma jornada específica
func (h *UserStateHandler) GetUserState(c *gin.Context) {
	userID := c.Param("userID")
	journeyIDStr := c.Param("journeyID")

	journeyID, err := primitive.ObjectIDFromHex(journeyIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid journey ID"})
		return
	}

	// TODO: Implementar busca de estado do usuário
	c.JSON(http.StatusOK, gin.H{
		"message":    "get user state",
		"user_id":    userID,
		"journey_id": journeyID,
	})
}

// AbandonJourney marca uma jornada como abandonada
func (h *UserStateHandler) AbandonJourney(c *gin.Context) {
	userID := c.Param("userID")
	journeyIDStr := c.Param("journeyID")

	journeyID, err := primitive.ObjectIDFromHex(journeyIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid journey ID"})
		return
	}

	// TODO: Implementar abandono de jornada
	c.JSON(http.StatusOK, gin.H{
		"message":    "journey abandoned",
		"user_id":    userID,
		"journey_id": journeyID,
	})
}
