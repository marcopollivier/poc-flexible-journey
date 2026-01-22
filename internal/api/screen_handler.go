package api

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/marcopollivier/poc-journey/internal/journey"
	"github.com/marcopollivier/poc-journey/internal/models"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type ScreenHandler struct {
	engine *journey.Engine
}

func NewScreenHandler(engine *journey.Engine) *ScreenHandler {
	return &ScreenHandler{
		engine: engine,
	}
}

// ListScreens lista todas as telas (placeholder - implementar filtros)
func (h *ScreenHandler) ListScreens(c *gin.Context) {
	productID := c.Query("product_id")

	// TODO: Implementar listagem com filtros
	c.JSON(http.StatusOK, gin.H{"message": "list screens", "product_id": productID})
}

// GetScreen retorna uma tela específica
func (h *ScreenHandler) GetScreen(c *gin.Context) {
	id := c.Param("id")

	// TODO: Implementar busca por ID
	c.JSON(http.StatusOK, gin.H{"message": "get screen", "id": id})
}

// CreateScreen cria uma nova tela
func (h *ScreenHandler) CreateScreen(c *gin.Context) {
	var screen models.Screen
	if err := c.ShouldBindJSON(&screen); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// TODO: Implementar criação de tela
	c.JSON(http.StatusCreated, gin.H{"message": "screen created", "screen": screen})
}

// UpdateScreen atualiza uma tela existente
func (h *ScreenHandler) UpdateScreen(c *gin.Context) {
	id := c.Param("id")
	var screen models.Screen

	if err := c.ShouldBindJSON(&screen); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// TODO: Implementar atualização
	c.JSON(http.StatusOK, gin.H{"message": "screen updated", "id": id, "screen": screen})
}

// DeleteScreen remove uma tela
func (h *ScreenHandler) DeleteScreen(c *gin.Context) {
	id := c.Param("id")

	// TODO: Implementar remoção
	c.JSON(http.StatusOK, gin.H{"message": "screen deleted", "id": id})
}
