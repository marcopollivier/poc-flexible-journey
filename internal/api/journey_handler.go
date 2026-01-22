package api

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/marcopollivier/poc-journey/internal/journey"
	"github.com/marcopollivier/poc-journey/internal/models"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type JourneyHandler struct {
	engine *journey.Engine
}

func NewJourneyHandler(engine *journey.Engine) *JourneyHandler {
	return &JourneyHandler{
		engine: engine,
	}
}


















































































































































}	c.JSON(http.StatusOK, gin.H{"message": "journey deleted", "id": id})	// TODO: Implementar remoção		id := c.Param("id")func (h *JourneyHandler) DeleteJourney(c *gin.Context) {// DeleteJourney remove uma jornada (admin)}	c.JSON(http.StatusOK, gin.H{"message": "journey updated", "id": id, "journey": journey})	// TODO: Implementar atualização		}		return		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})	if err := c.ShouldBindJSON(&journey); err != nil {		var journey models.Journey	id := c.Param("id")func (h *JourneyHandler) UpdateJourney(c *gin.Context) {// UpdateJourney atualiza uma jornada existente (admin)}	c.JSON(http.StatusCreated, gin.H{"message": "journey created", "journey": journey})	// TODO: Implementar criação de jornada		}		return		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})	if err := c.ShouldBindJSON(&journey); err != nil {	var journey models.Journeyfunc (h *JourneyHandler) CreateJourney(c *gin.Context) {// CreateJourney cria uma nova jornada (admin)}	c.JSON(http.StatusOK, gin.H{"message": "get journey", "id": id})	// TODO: Implementar busca por ID		id := c.Param("id")func (h *JourneyHandler) GetJourney(c *gin.Context) {// GetJourney retorna uma jornada específica (admin)}	c.JSON(http.StatusOK, gin.H{"message": "list journeys", "product_id": productID})	// TODO: Implementar listagem de jornadas		productID := c.Query("product_id")func (h *JourneyHandler) ListJourneys(c *gin.Context) {// ListJourneys lista todas as jornadas (admin)// Admin methods for journey management}	c.JSON(http.StatusOK, gin.H{"available_screens": screens})	}		return		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})	if err != nil {	screens, err := h.engine.GetAvailableScreens(c.Request.Context(), userID, journeyID)	}		return		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid journey ID"})	if err != nil {	journeyID, err := primitive.ObjectIDFromHex(journeyIDStr)	journeyIDStr := c.Param("journeyID")	userID := c.Param("userID")func (h *JourneyHandler) GetAvailableScreens(c *gin.Context) {// GetAvailableScreens retorna todas as telas disponíveis para navegação}	c.JSON(http.StatusOK, screenResponse)	}		return		c.JSON(status, gin.H{"error": err.Error()})		}			status = http.StatusNotFound		case journey.ErrScreenNotFound, journey.ErrJourneyNotFound:			status = http.StatusBadRequest		case journey.ErrInvalidTransition, journey.ErrPrerequisitesMissing:		switch err {		status := http.StatusInternalServerError		// Determine status code based on error type	if err != nil {	)		req.Context,		req.TargetScreen,		journeyID,		req.UserID,		c.Request.Context(),	screenResponse, err := h.engine.NavigateToScreen(	}		return		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid journey ID"})	if err != nil {	journeyID, err := primitive.ObjectIDFromHex(req.JourneyID)	}		return		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})	if err := c.ShouldBindJSON(&req); err != nil {	var req journey.NavigationRequestfunc (h *JourneyHandler) NavigateToScreen(c *gin.Context) {// NavigateToScreen navega para uma nova tela}	c.JSON(http.StatusOK, screenResponse)	}		return		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})	if err != nil {	screenResponse, err := h.engine.GetCurrentScreen(c.Request.Context(), userID, journeyID)	}		return		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid journey ID"})	if err != nil {	journeyID, err := primitive.ObjectIDFromHex(journeyIDStr)	journeyIDStr := c.Param("journeyID")	userID := c.Param("userID")func (h *JourneyHandler) GetCurrentScreen(c *gin.Context) {// GetCurrentScreen retorna a tela atual do usuário}	c.JSON(http.StatusOK, session)	}		return		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})	if err != nil {	session, err := h.engine.StartJourney(c.Request.Context(), req.UserID, req.ProductID)	}		return		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})	if err := c.ShouldBindJSON(&req); err != nil {	var req journey.StartJourneyRequestfunc (h *JourneyHandler) StartJourney(c *gin.Context) {// StartJourney inicia uma nova jornada para um usuário