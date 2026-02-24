package handlers

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/marcopollivier/poc-journey/journey-bff/internal/journey"
)

type JourneyHandler struct {
	engine *journey.Engine
}

func NewJourneyHandler(engine *journey.Engine) *JourneyHandler {
	return &JourneyHandler{
		engine: engine,
	}
}

// convertJourneyResponse converts journey response to handler response
func convertJourneyResponse(jr *journey.JourneyResponse) *JourneyResponse {
	return &JourneyResponse{
		JourneyID:  jr.JourneyID,
		SessionID:  jr.SessionID,
		Context:    jr.Context,
		StepConfig: jr.StepConfig,
		Navigation: NavigationResponse{
			Current: jr.Navigation.Current,
			Next:    jr.Navigation.Next,
			Progress: ProgressResponse{
				Step:  jr.Navigation.Progress.Step,
				Total: jr.Navigation.Progress.Total,
			},
		},
		Actions: jr.Actions,
	}
}

// StartJourney starts a new journey session
func (h *JourneyHandler) StartJourney(c *gin.Context) {
	var req StartJourneyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("❌ [HANDLER.StartJourney] Bind error: %v", err)
		c.JSON(http.StatusBadRequest, ErrorResponse{
			Error:   "invalid_request",
			Message: err.Error(),
		})
		return
	}
	log.Printf("📥 [HANDLER.StartJourney] journey=%s user=%s version=%q", req.JourneyName, req.UserID, req.JourneyVersion)

	response, err := h.engine.StartJourney(req.JourneyName, req.JourneyVersion, req.UserID, req.InitialContext)
	if err != nil {
		log.Printf("❌ [HANDLER.StartJourney] Erro: %v", err)
		c.JSON(http.StatusInternalServerError, ErrorResponse{
			Error:   "start_journey_failed",
			Message: err.Error(),
		})
		return
	}
	log.Printf("📤 [HANDLER.StartJourney] OK session=%s step=%s", response.SessionID, response.Navigation.Current)

	c.JSON(http.StatusOK, convertJourneyResponse(response))
}

// ProcessStep processes the next step in the journey
func (h *JourneyHandler) ProcessStep(c *gin.Context) {
	var req ProcessStepRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("❌ [HANDLER.ProcessStep] Bind error: %v", err)
		c.JSON(http.StatusBadRequest, ErrorResponse{
			Error:   "invalid_request",
			Message: err.Error(),
		})
		return
	}
	log.Printf("📥 [HANDLER.ProcessStep] session=%s from=%s action=%s", req.SessionID, req.Navigation.From, req.Navigation.Action)

	response, err := h.engine.ProcessStep(req.SessionID, req.Navigation.From, req.Navigation.Action, req.Payload)
	if err != nil {
		log.Printf("❌ [HANDLER.ProcessStep] Erro: %v", err)
		c.JSON(http.StatusInternalServerError, ErrorResponse{
			Error:   "process_step_failed",
			Message: err.Error(),
		})
		return
	}
	log.Printf("📤 [HANDLER.ProcessStep] OK session=%s step=%s", response.SessionID, response.Navigation.Current)

	c.JSON(http.StatusOK, convertJourneyResponse(response))
}

// GetJourneyState gets the current state of a journey session
func (h *JourneyHandler) GetJourneyState(c *gin.Context) {
	sessionID := c.Param("sessionId")
	if sessionID == "" {
		c.JSON(http.StatusBadRequest, ErrorResponse{
			Error:   "missing_session_id",
			Message: "Session ID is required",
		})
		return
	}
	log.Printf("📥 [HANDLER.GetJourneyState] session=%s", sessionID)

	response, err := h.engine.GetJourneyState(sessionID)
	if err != nil {
		log.Printf("❌ [HANDLER.GetJourneyState] Erro: %v", err)
		c.JSON(http.StatusNotFound, ErrorResponse{
			Error:   "session_not_found",
			Message: err.Error(),
		})
		return
	}
	log.Printf("📤 [HANDLER.GetJourneyState] OK session=%s step=%s", response.SessionID, response.Navigation.Current)

	c.JSON(http.StatusOK, convertJourneyResponse(response))
}