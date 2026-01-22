package journey

import (
	"github.com/marcopollivier/poc-journey/internal/models"
)

// JourneySession representa uma sessão ativa de jornada
type JourneySession struct {
	Journey       *models.Journey          `json:"journey"`
	UserState     *models.UserJourneyState `json:"user_state"`
	CurrentScreen *models.Screen           `json:"current_screen"`
	NextScreens   []string                 `json:"next_screens"`
	Progress      float64                  `json:"progress"`
}

// ScreenResponse resposta com informações da tela atual
type ScreenResponse struct {
	Screen      *models.Screen         `json:"screen"`
	NextScreens []string               `json:"next_screens"`
	Progress    float64                `json:"progress"`
	Context     map[string]interface{} `json:"context"`
}

// NavigationRequest requisição de navegação
type NavigationRequest struct {
	UserID       string                 `json:"user_id"`
	JourneyID    string                 `json:"journey_id"`
	TargetScreen string                 `json:"target_screen"`
	Context      map[string]interface{} `json:"context,omitempty"`
}

// StartJourneyRequest requisição para iniciar jornada
type StartJourneyRequest struct {
	UserID    string `json:"user_id"`
	ProductID string `json:"product_id"`
}
