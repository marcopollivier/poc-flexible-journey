package handlers

import (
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
		JourneyID: jr.JourneyID,
		SessionID: jr.SessionID,
		Context:   jr.Context,
		Navigation: NavigationResponse{
			Current:   jr.Navigation.Current,
			Next:      jr.Navigation.Next,
			Previous:  jr.Navigation.Previous,
			AllowBack: jr.Navigation.AllowBack,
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
		c.JSON(http.StatusBadRequest, ErrorResponse{
			Error:   "invalid_request",
			Message: err.Error(),
		})
		return
	}

	response, err := h.engine.StartJourney(req.JourneyName, req.JourneyVersion, req.UserID, req.InitialContext)
	if err != nil {
		c.JSON(http.StatusInternalServerError, ErrorResponse{
			Error:   "start_journey_failed",
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, convertJourneyResponse(response))
}

// ProcessStep processes the next step in the journey
func (h *JourneyHandler) ProcessStep(c *gin.Context) {
	var req ProcessStepRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, ErrorResponse{
			Error:   "invalid_request",
			Message: err.Error(),
		})
		return
	}

	response, err := h.engine.ProcessStep(req.SessionID, req.Navigation.From, req.Navigation.Action, req.Payload)
	if err != nil {
		c.JSON(http.StatusInternalServerError, ErrorResponse{
			Error:   "process_step_failed",
			Message: err.Error(),
		})
		return
	}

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

	response, err := h.engine.GetJourneyState(sessionID)
	if err != nil {
		c.JSON(http.StatusNotFound, ErrorResponse{
			Error:   "session_not_found",
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, convertJourneyResponse(response))
}

// NavigateBack navigates back to previous step
func (h *JourneyHandler) NavigateBack(c *gin.Context) {
	sessionID := c.Param("sessionId")
	if sessionID == "" {
		c.JSON(http.StatusBadRequest, ErrorResponse{
			Error:   "missing_session_id",
			Message: "Session ID is required",
		})
		return
	}

	response, err := h.engine.NavigateBack(sessionID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, ErrorResponse{
			Error:   "navigate_back_failed",
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, convertJourneyResponse(response))
}